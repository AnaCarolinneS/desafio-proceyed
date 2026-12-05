import { delay, http, HttpResponse } from 'msw'
import { z } from 'zod'
import { server } from '../../mocks/node'
import { ApiError, request } from './httpClient'

const schema = z.object({ ok: z.boolean() })
const URL = '*/api/teste'

async function catchError(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise
  } catch (error) {
    if (error instanceof ApiError) return error
  }
  throw new Error('esperava ApiError')
}

describe('request', () => {
  it('retorna o corpo validado pelo schema', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ ok: true })))
    await expect(request('/api/teste', schema)).resolves.toEqual({ ok: true })
  })

  it('usa a mensagem do corpo de erro da API', async () => {
    server.use(
      http.get(URL, () =>
        HttpResponse.json(
          {
            timestamp: '',
            status: 409,
            error: 'Conflict',
            message: 'Sem estoque.',
            path: '/api/teste',
          },
          { status: 409 },
        ),
      ),
    )
    const error = await catchError(request('/api/teste', schema))
    expect(error).toMatchObject({ kind: 'http', status: 409, message: 'Sem estoque.' })
  })

  it('rejeita resposta fora do contrato', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ ok: 'sim' })))
    const error = await catchError(request('/api/teste', schema))
    expect(error.kind).toBe('invalid-response')
  })

  it('diferencia timeout de cancelamento', async () => {
    server.use(
      http.get(URL, async () => {
        await delay('infinite')
        return HttpResponse.json({ ok: true })
      }),
    )
    const timeout = await catchError(request('/api/teste', schema, { timeoutMs: 20 }))
    expect(timeout.kind).toBe('timeout')

    const controller = new AbortController()
    const pending = request('/api/teste', schema, { signal: controller.signal })
    controller.abort()
    expect((await catchError(pending)).kind).toBe('aborted')
  })

  it('não faz a requisição com um sinal já cancelado', async () => {
    const chamada = vi.fn(() => HttpResponse.json({ ok: true }))
    server.use(http.get(URL, chamada))
    const controller = new AbortController()
    controller.abort()

    expect(
      (await catchError(request('/api/teste', schema, { signal: controller.signal }))).kind,
    ).toBe('aborted')
    expect(chamada).not.toHaveBeenCalled()
  })

  it('trata falha de rede', async () => {
    server.use(http.get(URL, () => HttpResponse.error()))
    expect((await catchError(request('/api/teste', schema))).kind).toBe('network')
  })
})
