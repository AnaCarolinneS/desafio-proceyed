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

  it('soma linhas repetidas do mesmo produto antes de validar o estoque', async () => {
    // Moqueca tem 3 em estoque: 2 + 2 passaria se cada linha fosse validada sozinha
    const res = await postPedido({
      clienteId: 1,
      itens: [
        { produtoId: 6, quantidade: 2 },
        { produtoId: 6, quantidade: 2 },
      ],
    })
    expect(res.status).toBe(409)

    const ok = await postPedido({
      clienteId: 1,
      itens: [
        { produtoId: 1, quantidade: 1 },
        { produtoId: 1, quantidade: 2 },
      ],
    })
    expect(pedidoSchema.parse(await ok.json()).itens).toEqual([
      expect.objectContaining({ produtoId: 1, quantidade: 3 }),
    ])
  })

  it('força erro com ?mockError', async () => {
    const res = await fetch(`${API}/produtos?mockError=produtos`)
    expect(res.status).toBe(500)
  })

  it('cria pedido como RECEBIDO com cópia do nome e do endereço do cliente', async () => {
    const res = await postPedido({ clienteId: 1, itens: [{ produtoId: 9, quantidade: 1 }] })
    const pedido = pedidoSchema.parse(await res.json())
    expect(pedido.status).toBe('RECEBIDO')

    const cliente = clienteSchema.parse(await (await fetch(`${API}/clientes/1`)).json())
    expect(pedido.enderecoEntrega).toEqual(cliente.endereco)
    expect(pedido.nomeCliente).toBe(cliente.nome)

    const { id, ...dados } = cliente
    await fetch(`${API}/clientes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...dados,
        nome: 'Maria Renomeada',
        endereco: { ...cliente.endereco, numero: '999' },
      }),
    })
    const salvo = pedidoSchema.parse(await (await fetch(`${API}/pedidos/${pedido.id}`)).json())
    expect(salvo.enderecoEntrega.numero).toBe(cliente.endereco.numero)
    expect(salvo.nomeCliente).toBe(cliente.nome)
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
