import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

/**
 * Filtros vivem na URL: o link pode ser compartilhado, o recarregamento mantem
 * a busca e o botao voltar do navegador funciona como esperado.
 */
export function useCatalogFilters() {
  const [params, setParams] = useSearchParams()
  const busca = params.get('q') ?? ''
  const categoria = params.get('categoria')

  const update = useCallback(
    (changes: Record<string, string | null>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value)
            else next.delete(key)
          }
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  return {
    busca,
    categoria,
    hasFilters: Boolean(busca || categoria),
    setBusca: useCallback((value: string) => update({ q: value }), [update]),
    setCategoria: useCallback((value: string | null) => update({ categoria: value }), [update]),
    clear: useCallback(() => update({ q: null, categoria: null }), [update]),
  }
}
