import { request } from '../../shared/api/httpClient'
import { pedidoSchema, pedidosSchema, type PedidoInput } from '../../shared/api/schemas'

export const getPedidos = (clienteId: number, signal?: AbortSignal) =>
  request(`/api/pedidos?clienteId=${clienteId}`, pedidosSchema, { signal })

export const getPedido = (id: number, signal?: AbortSignal) =>
  request(`/api/pedidos/${id}`, pedidoSchema, { signal })

// So ids e quantidades: preco, total e estoque sao decididos pelo servidor.
export const createPedido = (input: PedidoInput, signal?: AbortSignal) =>
  request('/api/pedidos', pedidoSchema, { method: 'POST', body: input, signal })

// Todos os pedidos, sem filtro de cliente. Usado so para o ranking "Mais pedidos";
// numa API real isso seria um endpoint agregado, sem expor pedidos de outras pessoas.
export const getTodosPedidos = (signal?: AbortSignal) =>
  request('/api/pedidos', pedidosSchema, { signal })
