import { useEffect, useReducer } from 'react'
import { ApiError } from './httpClient'

export type ApiState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'empty' }
  | { status: 'error'; error: ApiError }

type Action<T> =
  | { type: 'reset' }
  | { type: 'start' }
  | { type: 'resolve'; data: T; empty: boolean }
  | { type: 'reject'; error: ApiError }

function reducer<T>(_state: ApiState<T>, action: Action<T>): ApiState<T> {
  switch (action.type) {
    case 'reset':
      return { status: 'idle' }
    case 'start':
      return { status: 'loading' }
    case 'resolve':
      return action.empty ? { status: 'empty' } : { status: 'success', data: action.data }
    case 'reject':
      return { status: 'error', error: action.error }
  }
}

const defaultIsEmpty = (data: unknown) => Array.isArray(data) && data.length === 0

type Fetcher<T> = (signal: AbortSignal) => Promise<T>

/**
 * `fetcher` precisa ser estavel (useCallback ou funcao de modulo): cada nova
 * referencia dispara uma nova busca e cancela a anterior.
 * Passar `null` deixa o hook em `idle`, util para buscas condicionais.
 */
export function useApi<T>(
  fetcher: Fetcher<T> | null,
  isEmpty: (data: T) => boolean = defaultIsEmpty,
) {
  const [state, dispatch] = useReducer(reducer<T>, { status: fetcher ? 'loading' : 'idle' })
  const [attempt, retry] = useReducer((n: number) => n + 1, 0)

  useEffect(() => {
    // Busca que deixou de valer (ex.: cliente desmarcado) nao pode manter dados antigos na tela
    if (!fetcher) {
      dispatch({ type: 'reset' })
      return
    }
    const controller = new AbortController()
    dispatch({ type: 'start' })

    fetcher(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) dispatch({ type: 'resolve', data, empty: isEmpty(data) })
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        dispatch({
          type: 'reject',
          error: error instanceof ApiError ? error : new ApiError('network'),
        })
      },
    )

    return () => controller.abort()
    // isEmpty fica fora de proposito: mudar o criterio de vazio nao deve refazer a busca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher, attempt])

  return { state, retry }
}
