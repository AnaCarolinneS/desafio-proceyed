import { request } from '../../shared/api/httpClient'
import { produtoSchema, produtosSchema } from '../../shared/api/schemas'

export const getProdutos = (signal?: AbortSignal) =>
  request('/api/produtos', produtosSchema, { signal })

export const getProduto = (id: number, signal?: AbortSignal) =>
  request(`/api/produtos/${id}`, produtoSchema, { signal })
