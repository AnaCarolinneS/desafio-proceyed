const STORAGE_KEY = 'cozinha-da-vila:favoritos'

function readStored() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    // Dado de fora (pode ter sido editado a mao): so ids inteiros positivos passam
    return Array.isArray(parsed) ? parsed.filter((id) => Number.isInteger(id) && id > 0) : []
  } catch {
    return []
  }
}

export function createFavoritos() {
  const ids = new Set(readStored())

  return {
    ids,
    has: (id) => ids.has(id),
    toggle(id) {
      if (ids.has(id)) ids.delete(id)
      else ids.add(id)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
      } catch {
        // Storage bloqueado: favoritos valem so nesta visita
      }
      return ids.has(id)
    },
  }
}
