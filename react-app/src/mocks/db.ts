import { z } from 'zod'
import { clientesSchema, pedidosSchema, produtosSchema } from '../shared/api/schemas'
import { seedClientes, seedPedidos, seedProdutos } from './seed'

const dbSchema = z.object({
  produtos: produtosSchema,
  clientes: clientesSchema,
  pedidos: pedidosSchema,
})
export type MockDb = z.infer<typeof dbSchema>

const SEED: MockDb = { produtos: seedProdutos, clientes: seedClientes, pedidos: seedPedidos }

function hash(text: string): string {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = (h * 33) ^ text.charCodeAt(i)
  return (h >>> 0).toString(36)
}

// A chave carrega um hash do seed: qualquer mudanca no seed invalida o banco salvo
// sozinha, sem depender de lembrar de trocar uma versao manual.
const STORAGE_PREFIX = 'proceyed:mock-db:'
const STORAGE_KEY = STORAGE_PREFIX + hash(JSON.stringify(SEED))

function createSeed(): MockDb {
  return structuredClone(SEED)
}

function removeStaleDbs() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(STORAGE_PREFIX) && key !== STORAGE_KEY) localStorage.removeItem(key)
    }
  } catch {
    // storage indisponivel: nada a limpar
  }
}

// Reserva para quando o localStorage nao grava (modo privado, cota cheia). Sem ela,
// a proxima leitura voltaria ao seed e a operacao "confirmada" sumiria.
let memoria: MockDb | null = null

export function readDb(): MockDb {
  if (memoria) return structuredClone(memoria)
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = dbSchema.safeParse(JSON.parse(raw))
      if (parsed.success) return parsed.data
    }
  } catch {
    // JSON corrompido ou storage indisponivel: cai no seed abaixo
  }
  removeStaleDbs()
  const seed = createSeed()
  writeDb(seed)
  return seed
}

export function writeDb(db: MockDb): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
    memoria = null
  } catch {
    memoria = structuredClone(db)
  }
}

export function resetDb(): void {
  writeDb(createSeed())
}

export function nextId(items: { id: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1
}
