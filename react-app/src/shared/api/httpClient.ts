import type { z } from 'zod'
import { apiErrorSchema } from './schemas'

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'invalid-response' | 'aborted'

const DEFAULT_MESSAGES: Record<ApiErrorKind, string> = {
  http: 'Não foi possível concluir a operação.',
  network: 'Sem conexão com o servidor. Verifique sua internet e tente novamente.',
  timeout: 'O servidor demorou demais para responder. Tente novamente.',
  'invalid-response': 'Recebemos uma resposta inesperada do servidor.',
  aborted: 'Requisição cancelada.',
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number

  constructor(kind: ApiErrorKind, message = DEFAULT_MESSAGES[kind], status?: number) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT'
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
}

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
const DEFAULT_TIMEOUT_MS = 10_000

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const parsed = apiErrorSchema.safeParse(await response.json())
    if (parsed.success) return parsed.data.message
  } catch {
    // corpo vazio ou nao-JSON: usa a mensagem padrao
  }
  return DEFAULT_MESSAGES.http
}

export async function request<S extends z.ZodType>(
  path: string,
  schema: S,
  { method = 'GET', body, signal, timeoutMs = DEFAULT_TIMEOUT_MS }: RequestOptions = {},
): Promise<z.infer<S>> {
  // O listener de 'abort' abaixo nao dispara para um sinal que ja chegou cancelado
  if (signal?.aborted) throw new ApiError('aborted')

  // Controller proprio para distinguir timeout de cancelamento feito por quem chamou.
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  const forwardAbort = () => controller.abort()
  signal?.addEventListener('abort', forwardAbort, { once: true })

  try {
    let response: Response
    try {
      response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      })
    } catch {
      if (timedOut) throw new ApiError('timeout')
      if (signal?.aborted) throw new ApiError('aborted')
      throw new ApiError('network')
    }

    if (!response.ok) {
      throw new ApiError('http', await readErrorMessage(response), response.status)
    }

    let json: unknown
    try {
      json = await response.json()
    } catch {
      throw new ApiError('invalid-response')
    }

    const parsed = schema.safeParse(json)
    if (!parsed.success) throw new ApiError('invalid-response')
    return parsed.data
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', forwardAbort)
  }
}
