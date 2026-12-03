import { z } from 'zod'
import { clientesSchema, pedidosSchema, produtosSchema } from '../shared/api/schemas'
import { seedClientes, seedPedidos, seedProdutos } from './seed'

const STORAGE_KEY = 'proceyed:mock-db:v2'

const dbSchema = z.object({
  produtos: produtosSchema,
  clientes: clientesSchema,
  pedidos: pedidosSchema,
})
export type MockDb = z.infer<typeof dbSchema>

function createSeed(): MockDb {
  return structuredClone({ produtos: seedProdutos, clientes: seedClientes, pedidos: seedPedidos })
}

export function readDb(): MockDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = dbSchema.safeParse(JSON.parse(raw))
      if (parsed.success) return parsed.data
    }
  } catch {
    // JSON corrompido ou storage indisponivel: cai no seed abaixo
  }
  const seed = createSeed()
  writeDb(seed)
  return seed
}

export function writeDb(db: MockDb): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // Storage cheio ou bloqueado (modo privado): o mock segue funcionando so em memoria
  }
}

export function resetDb(): void {
  writeDb(createSeed())
}

export function nextId(items: { id: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1
}
