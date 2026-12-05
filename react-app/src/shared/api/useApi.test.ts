import { act, renderHook, waitFor } from '@testing-library/react'
import { ApiError } from './httpClient'
import { useApi } from './useApi'

describe('useApi', () => {
  it('vai de loading para success', async () => {
    const fetcher = () => Promise.resolve([1, 2])
    const { result } = renderHook(() => useApi(fetcher))
    expect(result.current.state.status).toBe('loading')
    await waitFor(() => expect(result.current.state).toEqual({ status: 'success', data: [1, 2] }))
  })

  it('marca lista vazia como empty', async () => {
    const fetcher = () => Promise.resolve([])
    const { result } = renderHook(() => useApi(fetcher))
    await waitFor(() => expect(result.current.state.status).toBe('empty'))
  })

  it('fica em idle sem fetcher', () => {
    const { result } = renderHook(() => useApi(null))
    expect(result.current.state.status).toBe('idle')
  })

  it('volta para idle quando a busca deixa de valer', async () => {
    const fetcher = vi.fn().mockResolvedValue(['pedido'])
    const { result, rerender } = renderHook(({ f }) => useApi(f), {
      initialProps: { f: fetcher as typeof fetcher | null },
    })
    await waitFor(() => expect(result.current.state.status).toBe('success'))

    rerender({ f: null })
    expect(result.current.state.status).toBe('idle')
  })

  it('expõe o erro e permite tentar de novo', async () => {
    const fetcher = vi
      .fn<(signal: AbortSignal) => Promise<string[]>>()
      .mockRejectedValueOnce(new ApiError('http', 'Falhou', 500))
      .mockResolvedValueOnce(['ok'])
    const { result } = renderHook(() => useApi(fetcher))

    await waitFor(() => expect(result.current.state.status).toBe('error'))
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.state).toEqual({ status: 'success', data: ['ok'] }))
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('cancela a requisição ao desmontar', () => {
    let received: AbortSignal | undefined
    const fetcher = (signal: AbortSignal) => {
      received = signal
      return new Promise<string[]>(() => {})
    }
    const { unmount } = renderHook(() => useApi(fetcher))
    unmount()
    expect(received?.aborted).toBe(true)
  })
})
