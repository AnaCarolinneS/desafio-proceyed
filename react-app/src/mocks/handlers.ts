import { delay, http, HttpResponse } from 'msw'
import { clienteInputSchema, pedidoInputSchema, type Pedido } from '../shared/api/schemas'
import { nextId, readDb, writeDb } from './db'

function apiError(status: number, error: string, message: string, request: Request) {
  return HttpResponse.json(
    {
      timestamp: new Date().toISOString(),
      status,
      error,
      message,
      path: new URL(request.url).pathname,
    },
    { status },
  )
}

async function simulateLatency() {
  if (import.meta.env.MODE === 'test') return
  await delay(300 + Math.random() * 700)
}

// `?mockError=1` na URL da pagina (ou da requisicao) derruba todas as rotas;
// `?mockError=pedidos` derruba so um recurso. Serve para demonstrar os estados de erro.
function forcedError(request: Request, recurso: string) {
  const fromRequest = new URL(request.url).searchParams.get('mockError')
  const fromPage =
    typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('mockError')
  const flag = fromRequest ?? fromPage
  if (flag === '1' || flag === recurso) {
    return apiError(500, 'Internal Server Error', 'Erro simulado pelo mock.', request)
  }
  return null
}

function parseId(value: string | readonly string[] | undefined): number | null {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

const toCents = (value: number) => Math.round(value * 100)

export const handlers = [
  http.get('*/api/produtos', async ({ request }) => {
    await simulateLatency()
    return forcedError(request, 'produtos') ?? HttpResponse.json(readDb().produtos)
  }),

  http.get('*/api/produtos/:id', async ({ request, params }) => {
    await simulateLatency()
    const erro = forcedError(request, 'produtos')
    if (erro) return erro
    const produto = readDb().produtos.find((p) => p.id === parseId(params.id))
    return produto
      ? HttpResponse.json(produto)
      : apiError(404, 'Not Found', 'Produto não encontrado.', request)
  }),

  http.get('*/api/clientes', async ({ request }) => {
    await simulateLatency()
    return forcedError(request, 'clientes') ?? HttpResponse.json(readDb().clientes)
  }),

  http.get('*/api/clientes/:id', async ({ request, params }) => {
    await simulateLatency()
    const erro = forcedError(request, 'clientes')
    if (erro) return erro
    const cliente = readDb().clientes.find((c) => c.id === parseId(params.id))
    return cliente
      ? HttpResponse.json(cliente)
      : apiError(404, 'Not Found', 'Cliente não encontrado.', request)
  }),

  http.post('*/api/clientes', async ({ request }) => {
    await simulateLatency()
    const erro = forcedError(request, 'clientes')
    if (erro) return erro
    const body = clienteInputSchema.safeParse(await request.json().catch(() => null))
    if (!body.success) {
      return apiError(400, 'Bad Request', 'Dados do cliente inválidos.', request)
    }
    const db = readDb()
    const email = body.data.email.toLowerCase()
    if (db.clientes.some((c) => c.email.toLowerCase() === email)) {
      return apiError(409, 'Conflict', 'Já existe um cliente com este e-mail.', request)
    }
    const cliente = { id: nextId(db.clientes), ...body.data, email }
    db.clientes.push(cliente)
    writeDb(db)
    return HttpResponse.json(cliente, { status: 201 })
  }),

  http.put('*/api/clientes/:id', async ({ request, params }) => {
    await simulateLatency()
    const erro = forcedError(request, 'clientes')
    if (erro) return erro
    const id = parseId(params.id)
    const body = clienteInputSchema.safeParse(await request.json().catch(() => null))
    if (!body.success) {
      return apiError(400, 'Bad Request', 'Dados do cliente inválidos.', request)
    }
    const db = readDb()
    const index = db.clientes.findIndex((c) => c.id === id)
    if (index === -1) return apiError(404, 'Not Found', 'Cliente não encontrado.', request)
    const email = body.data.email.toLowerCase()
    if (db.clientes.some((c) => c.id !== id && c.email.toLowerCase() === email)) {
      return apiError(409, 'Conflict', 'Já existe um cliente com este e-mail.', request)
    }
    const cliente = { ...db.clientes[index], ...body.data, email }
    db.clientes[index] = cliente
    writeDb(db)
    return HttpResponse.json(cliente)
  }),

  http.get('*/api/pedidos', async ({ request }) => {
    await simulateLatency()
    const erro = forcedError(request, 'pedidos')
    if (erro) return erro
    const clienteId = parseId(new URL(request.url).searchParams.get('clienteId') ?? undefined)
    const pedidos = readDb().pedidos
    return HttpResponse.json(clienteId ? pedidos.filter((p) => p.clienteId === clienteId) : pedidos)
  }),

  http.get('*/api/pedidos/:id', async ({ request, params }) => {
    await simulateLatency()
    const erro = forcedError(request, 'pedidos')
    if (erro) return erro
    const pedido = readDb().pedidos.find((p) => p.id === parseId(params.id))
    return pedido
      ? HttpResponse.json(pedido)
      : apiError(404, 'Not Found', 'Pedido não encontrado.', request)
  }),

  http.post('*/api/pedidos', async ({ request }) => {
    await simulateLatency()
    const erro = forcedError(request, 'pedidos')
    if (erro) return erro
    const body = pedidoInputSchema.safeParse(await request.json().catch(() => null))
    if (!body.success) {
      return apiError(
        400,
        'Bad Request',
        'Pedido inválido: quantidades devem ser inteiras e maiores que zero.',
        request,
      )
    }
    const db = readDb()
    const cliente = db.clientes.find((c) => c.id === body.data.clienteId)
    if (!cliente) {
      return apiError(422, 'Unprocessable Entity', 'Cliente não encontrado.', request)
    }

    // Linhas repetidas do mesmo produto viram uma so: o estoque e validado contra o
    // total pedido (2 + 2 de um produto com 3 em estoque precisa ser recusado).
    const quantidades = new Map<number, number>()
    for (const { produtoId, quantidade } of body.data.itens) {
      quantidades.set(produtoId, (quantidades.get(produtoId) ?? 0) + quantidade)
    }

    const itens: Pedido['itens'] = []
    for (const [produtoId, quantidade] of quantidades) {
      const produto = db.produtos.find((p) => p.id === produtoId)
      if (!produto) {
        return apiError(422, 'Unprocessable Entity', `Produto ${produtoId} não existe.`, request)
      }
      if (!produto.disponivel) {
        return apiError(409, 'Conflict', `"${produto.nome}" está indisponível no momento.`, request)
      }
      if (produto.estoque < quantidade) {
        return apiError(
          409,
          'Conflict',
          `Estoque insuficiente para "${produto.nome}": restam ${produto.estoque}.`,
          request,
        )
      }
      const subtotalCents = toCents(produto.preco) * quantidade
      itens.push({
        produtoId,
        nomeProduto: produto.nome,
        quantidade,
        precoUnitario: produto.preco,
        subtotal: subtotalCents / 100,
      })
    }

    for (const item of itens) {
      const produto = db.produtos.find((p) => p.id === item.produtoId)!
      produto.estoque -= item.quantidade
      if (produto.estoque === 0) produto.disponivel = false
    }

    const pedido: Pedido = {
      id: nextId(db.pedidos),
      clienteId: body.data.clienteId,
      nomeCliente: cliente.nome,
      dataCriacao: new Date().toISOString(),
      status: 'RECEBIDO',
      enderecoEntrega: structuredClone(cliente.endereco),
      itens,
      total: itens.reduce((sum, item) => sum + toCents(item.subtotal), 0) / 100,
    }
    db.pedidos.push(pedido)
    writeDb(db)
    return HttpResponse.json(pedido, { status: 201 })
  }),
]
