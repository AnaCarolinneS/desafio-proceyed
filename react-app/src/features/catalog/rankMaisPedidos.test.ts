import { seedPedidos, seedProdutos } from '../../mocks/seed'
import { rankMaisPedidos } from './rankMaisPedidos'

describe('rankMaisPedidos', () => {
  it('ordena por unidades vendidas, ignora cancelados e desempata pelo nome', () => {
    const nomes = rankMaisPedidos(seedPedidos, seedProdutos).map((p) => p.nome)
    expect(nomes).toEqual([
      'Bruschetta de tomate',
      'Limonada de hortelã',
      'Moqueca de banana-da-terra',
      'Pudim de leite',
    ])
  })

  it('não sugere produto que não pode ser comprado agora', () => {
    const produtos = seedProdutos.map((p) => (p.id === 1 ? { ...p, disponivel: false } : p))
    const nomes = rankMaisPedidos(seedPedidos, produtos).map((p) => p.nome)
    expect(nomes).not.toContain('Bruschetta de tomate')
  })
})
