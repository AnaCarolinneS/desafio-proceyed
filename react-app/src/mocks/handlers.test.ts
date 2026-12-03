import { clienteSchema, pedidoSchema, produtosSchema } from '../shared/api/schemas'

const API = 'http://localhost/api'

async function postPedido(body: unknown) {
  return fetch(`${API}/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('mock da API', () => {
  it('lista produtos no formato do contrato', async () => {
    const res = await fetch(`${API}/produtos`)
    expect(res.status).toBe(200)
    expect(produtosSchema.safeParse(await res.json()).success).toBe(true)
  })

  it('recalcula preços no servidor e ignora valores enviados pelo front', async () => {
    const res = await postPedido({
      clienteId: 1,
      itens: [{ produtoId: 1, quantidade: 3, preco: 0.01 }],
    })
    expect(res.status).toBe(201)
    const pedido = pedidoSchema.parse(await res.json())
    expect(pedido.itens[0]).toMatchObject({ precoUnitario: 24.9, subtotal: 74.7 })
    expect(pedido.total).toBe(74.7)
  })

  it('recusa produto indisponível com mensagem contextual', async () => {
    const res = await postPedido({ clienteId: 1, itens: [{ produtoId: 3, quantidade: 1 }] })
    expect(res.status).toBe(409)
    expect((await res.json()).message).toContain('Salada da horta')
  })

  it('recusa quantidade não inteira ou zero', async () => {
    for (const quantidade of [0, 1.5, -1]) {
      const res = await postPedido({ clienteId: 1, itens: [{ produtoId: 1, quantidade }] })
      expect(res.status).toBe(400)
    }
  })

  it('recusa quantidade acima do estoque', async () => {
    const res = await postPedido({ clienteId: 1, itens: [{ produtoId: 6, quantidade: 4 }] })
    expect(res.status).toBe(409)
  })

  it('força erro com ?mockError', async () => {
    const res = await fetch(`${API}/produtos?mockError=produtos`)
    expect(res.status).toBe(500)
  })

  it('cria pedido como RECEBIDO com cópia do endereço do cliente', async () => {
    const res = await postPedido({ clienteId: 1, itens: [{ produtoId: 9, quantidade: 1 }] })
    const pedido = pedidoSchema.parse(await res.json())
    expect(pedido.status).toBe('RECEBIDO')

    const cliente = clienteSchema.parse(await (await fetch(`${API}/clientes/1`)).json())
    expect(pedido.enderecoEntrega).toEqual(cliente.endereco)

    const { id, ...dados } = cliente
    await fetch(`${API}/clientes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...dados, endereco: { ...cliente.endereco, numero: '999' } }),
    })
    const salvo = pedidoSchema.parse(await (await fetch(`${API}/pedidos/${pedido.id}`)).json())
    expect(salvo.enderecoEntrega.numero).toBe(cliente.endereco.numero)
  })

  it('recusa cadastro de cliente sem endereço', async () => {
    const res = await fetch(`${API}/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: 'Ana', email: 'ana@exemplo.com', telefone: '(11) 90000-0003' }),
    })
    expect(res.status).toBe(400)
  })
})
