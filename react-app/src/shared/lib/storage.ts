import type { z } from 'zod'

// Tudo que vem do localStorage pode ter sido editado a mao ou gravado por uma versao
// antiga do app: so devolve o valor se passar no schema.
export function readStorage<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return null
    const parsed = schema.safeParse(JSON.parse(raw))
    if (parsed.success) return parsed.data
    localStorage.removeItem(key)
  } catch {
    // JSON corrompido ou storage bloqueado
  }
  return null
}

export function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage cheio ou bloqueado (modo privado): o app segue sem persistir
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // storage bloqueado: nada a remover
  }
}
