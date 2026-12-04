import { request } from '../../shared/api/httpClient'
import { clienteSchema, clientesSchema, type ClienteInput } from '../../shared/api/schemas'

export const getClientes = (signal?: AbortSignal) =>
  request('/api/clientes', clientesSchema, { signal })

export const getCliente = (id: number, signal?: AbortSignal) =>
  request(`/api/clientes/${id}`, clienteSchema, { signal })

export const createCliente = (input: ClienteInput, signal?: AbortSignal) =>
  request('/api/clientes', clienteSchema, { method: 'POST', body: input, signal })

export const updateCliente = (id: number, input: ClienteInput, signal?: AbortSignal) =>
  request(`/api/clientes/${id}`, clienteSchema, { method: 'PUT', body: input, signal })
