import { readDb, resetDb, writeDb } from './db'
import { seedProdutos } from './seed'

describe('mock db', () => {
  it('ignora e remove bancos salvos de seeds anteriores', () => {
    const antigo = { produtos: [], clientes: [], pedidos: [] }
    localStorage.setItem('proceyed:mock-db:v5', JSON.stringify(antigo))

    expect(readDb().produtos).toHaveLength(seedProdutos.length)
    expect(localStorage.getItem('proceyed:mock-db:v5')).toBeNull()
  })

  it('mantém as alterações em memória quando o localStorage não grava', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError')
    })
    const db = readDb()
    db.produtos[0].estoque = 0
    writeDb(db)

    expect(readDb().produtos[0].estoque).toBe(0)

    setItem.mockRestore()
    resetDb()
    expect(readDb().produtos[0].estoque).toBe(seedProdutos[0].estoque)
  })

  it('descarta banco salvo corrompido', () => {
    readDb()
    const key = Object.keys(localStorage).find((k) => k.startsWith('proceyed:mock-db:'))!
    localStorage.setItem(key, '{ isso nao e json')
    expect(readDb().produtos).toHaveLength(seedProdutos.length)
  })
})
