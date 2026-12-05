import type { Produto } from '../../shared/api/schemas'
import {
  cartCount,
  cartReducer,
  cartStateSchema,
  cartTotal,
  emptyCart,
  type CartState,
} from './cartReducer'

const produto = (overrides: Partial<Produto> = {}): Produto => ({
  id: 1,
  nome: 'Risoto',
  descricao: '',
  preco: 58,
  categoria: 'Pratos principais',
  imagemUrl: null,
  disponivel: true,
  estoque: 10,
  ...overrides,
})

const withItem = (quantidade: number, overrides: Partial<Produto> = {}): CartState =>
  cartReducer(emptyCart, { type: 'add', produto: produto(overrides), quantidade })

describe('cartReducer', () => {
  it('adiciona um produto novo com quantidade 1 por padrão', () => {
    const state = cartReducer(emptyCart, { type: 'add', produto: produto() })
    expect(state.items).toEqual([expect.objectContaining({ produtoId: 1, quantidade: 1 })])
  })

  it('soma a quantidade quando o produto já está no carrinho', () => {
    const state = cartReducer(withItem(2), { type: 'add', produto: produto() })
    expect(state.items).toHaveLength(1)
    expect(state.items[0].quantidade).toBe(3)
  })

  it('não adiciona produto indisponível ou sem estoque (RN-002)', () => {
    expect(cartReducer(emptyCart, { type: 'add', produto: produto({ disponivel: false }) })).toBe(
      emptyCart,
    )
    expect(cartReducer(emptyCart, { type: 'add', produto: produto({ estoque: 0 }) })).toBe(
      emptyCart,
    )
  })

  it('limita a quantidade ao estoque', () => {
    const state = withItem(50, { estoque: 3 })
    expect(state.items[0].quantidade).toBe(3)
  })

  it('aceita só quantidades inteiras (RN-001)', () => {
    const state = cartReducer(withItem(1), { type: 'setQuantity', produtoId: 1, quantidade: 2.7 })
    expect(state.items[0].quantidade).toBe(2)

    const unchanged = cartReducer(state, { type: 'setQuantity', produtoId: 1, quantidade: NaN })
    expect(unchanged).toBe(state)
  })

  it('remove o item quando a quantidade chega a zero', () => {
    const state = cartReducer(withItem(1), { type: 'setQuantity', produtoId: 1, quantidade: 0 })
    expect(state.items).toEqual([])
  })

  it('remove e limpa', () => {
    const two = cartReducer(withItem(1), { type: 'add', produto: produto({ id: 2 }) })
    expect(
      cartReducer(two, { type: 'remove', produtoId: 1 }).items.map((i) => i.produtoId),
    ).toEqual([2])
    expect(cartReducer(two, { type: 'clear' })).toEqual(emptyCart)
  })
})

describe('regras do carrinho', () => {
  it('add com quantidade zero ou negativa não altera o carrinho', () => {
    const state = withItem(3)
    expect(cartReducer(state, { type: 'add', produto: produto(), quantidade: -2 })).toBe(state)
    expect(cartReducer(state, { type: 'add', produto: produto(), quantidade: 0 })).toBe(state)
  })

  it('descarta carrinho salvo com produto repetido ou acima do estoque', () => {
    const item = withItem(2).items[0]
    expect(cartStateSchema.safeParse({ items: [item] }).success).toBe(true)
    expect(cartStateSchema.safeParse({ items: [item, item] }).success).toBe(false)
    expect(cartStateSchema.safeParse({ items: [{ ...item, quantidade: 11 }] }).success).toBe(false)
    expect(cartStateSchema.safeParse({ items: [{ ...item, estoque: 0 }] }).success).toBe(false)
  })
})

describe('desfazer remoção', () => {
  it('devolve os itens removidos na posição original', () => {
    const cheio = cartReducer(withItem(2), {
      type: 'add',
      produto: produto({ id: 2, nome: 'Suco' }),
    })
    const semRisoto = cartReducer(cheio, { type: 'remove', produtoId: 1 })

    const restaurado = cartReducer(semRisoto, { type: 'restore', items: cheio.items })
    expect(restaurado.items).toEqual(cheio.items)
  })

  it('não duplica um item que já voltou ao carrinho', () => {
    const removido = cartReducer(withItem(2), { type: 'clear' })
    const readicionado = cartReducer(removido, { type: 'add', produto: produto(), quantidade: 5 })

    const restaurado = cartReducer(readicionado, { type: 'restore', items: withItem(2).items })
    expect(restaurado).toBe(readicionado)
  })
})

describe('totais (RN-003)', () => {
  it('calcula total e contagem sem erro de ponto flutuante', () => {
    let state = withItem(3, { id: 1, preco: 0.1 })
    state = cartReducer(state, { type: 'add', produto: produto({ id: 2, preco: 0.2 }) })
    expect(cartTotal(state)).toBe(0.5)
    expect(cartCount(state)).toBe(4)
  })
})
