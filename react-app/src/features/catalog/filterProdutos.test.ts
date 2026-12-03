import { seedProdutos } from '../../mocks/seed'
import { filterProdutos, listCategorias, normalize } from './filterProdutos'

describe('normalize', () => {
  it('ignora acentos, caixa e espaços nas pontas', () => {
    expect(normalize('  Água com GÁS ')).toBe('agua com gas')
  })
})

describe('filterProdutos', () => {
  it('sem filtros devolve tudo', () => {
    expect(filterProdutos(seedProdutos, { busca: '', categoria: null })).toHaveLength(
      seedProdutos.length,
    )
  })

  it('combina busca por nome e categoria', () => {
    const result = filterProdutos(seedProdutos, { busca: 'suco', categoria: 'Bebidas' })
    expect(result.map((p) => p.nome)).toEqual(['Suco de laranja natural'])
  })

  it('não encontra item de outra categoria', () => {
    expect(filterProdutos(seedProdutos, { busca: 'suco', categoria: 'Sobremesas' })).toEqual([])
  })
})

describe('listCategorias', () => {
  it('lista categorias únicas na ordem em que aparecem', () => {
    expect(listCategorias(seedProdutos)).toEqual([
      'Entradas',
      'Pratos principais',
      'Bebidas',
      'Sobremesas',
    ])
  })
})
