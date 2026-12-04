import { readDb } from './db'
import { seedProdutos } from './seed'

describe('mock db', () => {
  it('ignora e remove bancos salvos de seeds anteriores', () => {
    const antigo = { produtos: [], clientes: [], pedidos: [] }
    localStorage.setItem('proceyed:mock-db:v5', JSON.stringify(antigo))

    expect(readDb().produtos).toHaveLength(seedProdutos.length)
    expect(localStorage.getItem('proceyed:mock-db:v5')).toBeNull()
  })

  it('descarta banco salvo corrompido', () => {
    readDb()
    const key = Object.keys(localStorage).find((k) => k.startsWith('proceyed:mock-db:'))!
    localStorage.setItem(key, '{ isso nao e json')
    expect(readDb().produtos).toHaveLength(seedProdutos.length)
  })
})
