import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { readStorage, writeStorage } from '../../shared/lib/storage'

const KEY = 'proceyed:favoritos'
const schema = z.array(z.number().int().positive())

// Store minimo fora do React: card, detalhe e filtro leem o mesmo Set sem
// precisar de mais um Provider, e a lista sobrevive ao recarregar a pagina.
let favoritos: ReadonlySet<number> = new Set(readStorage(KEY, schema) ?? [])
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function toggleFavorito(id: number): boolean {
  const next = new Set(favoritos)
  const added = !next.delete(id)
  if (added) next.add(id)
  favoritos = next
  writeStorage(KEY, [...next])
  listeners.forEach((listener) => listener())
  return added
}

// Usado nos testes, que limpam o localStorage entre um caso e outro.
export function resetFavoritos() {
  favoritos = new Set(readStorage(KEY, schema) ?? [])
  listeners.forEach((listener) => listener())
}

export function useFavoritos(): ReadonlySet<number> {
  return useSyncExternalStore(subscribe, () => favoritos)
}
