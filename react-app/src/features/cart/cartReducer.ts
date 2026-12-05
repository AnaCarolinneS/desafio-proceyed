import { z } from 'zod'
import type { Produto } from '../../shared/api/schemas'

// Copia dos dados do produto so para exibir o carrinho. O preco aqui e informativo:
// o pedido envia apenas ids e quantidades e o servidor recalcula tudo.
export const cartItemSchema = z.object({
  produtoId: z.number().int().positive(),
  nome: z.string().min(1),
  categoria: z.string().min(1),
  preco: z.number().nonnegative(),
  imagemUrl: z.string().nullable(),
  estoque: z.number().int().nonnegative(),
  quantidade: z.number().int().positive(),
})
export type CartItem = z.infer<typeof cartItemSchema>

// Alem dos tipos, as regras do carrinho: um item por produto e quantidade dentro do
// estoque. Um carrinho salvo que fure isso (editado a mao, versao antiga) e descartado.
export const cartStateSchema = z.object({
  items: z
    .array(cartItemSchema.refine((item) => item.quantidade <= item.estoque))
    .refine((items) => new Set(items.map((i) => i.produtoId)).size === items.length),
})
export type CartState = z.infer<typeof cartStateSchema>

export type CartAction =
  | { type: 'add'; produto: Produto; quantidade?: number }
  | { type: 'setQuantity'; produtoId: number; quantidade: number }
  | { type: 'remove'; produtoId: number }
  | { type: 'clear' }
  | { type: 'restore'; items: CartItem[] }

export const emptyCart: CartState = { items: [] }

function isAvailable(produto: Produto): boolean {
  return produto.disponivel && produto.estoque > 0
}

// RN-001: quantidade inteira e positiva, limitada ao estoque conhecido.
function clamp(quantidade: number, estoque: number): number {
  return Math.min(Math.max(Math.trunc(quantidade), 0), estoque)
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const { produto, quantidade = 1 } = action
      // "add" so acrescenta; diminuir e com setQuantity
      if (!isAvailable(produto) || !Number.isFinite(quantidade) || quantidade <= 0) return state

      const existing = state.items.find((item) => item.produtoId === produto.id)
      const next = clamp((existing?.quantidade ?? 0) + quantidade, produto.estoque)
      if (next === 0 || next === existing?.quantidade) return state

      const item: CartItem = {
        produtoId: produto.id,
        nome: produto.nome,
        categoria: produto.categoria,
        preco: produto.preco,
        imagemUrl: produto.imagemUrl,
        estoque: produto.estoque,
        quantidade: next,
      }
      return {
        items: existing
          ? state.items.map((i) => (i.produtoId === produto.id ? item : i))
          : [...state.items, item],
      }
    }

    case 'setQuantity': {
      if (!Number.isFinite(action.quantidade)) return state
      const existing = state.items.find((item) => item.produtoId === action.produtoId)
      if (!existing) return state

      const next = clamp(action.quantidade, existing.estoque)
      if (next === 0) return cartReducer(state, { type: 'remove', produtoId: action.produtoId })
      if (next === existing.quantidade) return state
      return {
        items: state.items.map((i) =>
          i.produtoId === action.produtoId ? { ...i, quantidade: next } : i,
        ),
      }
    }

    case 'remove': {
      const items = state.items.filter((item) => item.produtoId !== action.produtoId)
      return items.length === state.items.length ? state : { items }
    }

    case 'clear':
      return state.items.length === 0 ? state : emptyCart

    // "Desfazer": devolve itens removidos na posicao em que estavam. Item que voltou
    // ao carrinho por outro caminho nesse meio-tempo fica como esta.
    case 'restore': {
      const items = [...state.items]
      action.items.forEach((item, index) => {
        if (items.some((i) => i.produtoId === item.produtoId)) return
        items.splice(Math.min(index, items.length), 0, item)
      })
      return items.length === state.items.length ? state : { items }
    }
  }
}

// Soma em centavos para nao acumular erro de ponto flutuante (0.1 + 0.2).
function toCents(value: number): number {
  return Math.round(value * 100)
}

export function itemSubtotal(item: CartItem): number {
  return (toCents(item.preco) * item.quantidade) / 100
}

export function cartTotal(state: CartState): number {
  return state.items.reduce((sum, item) => sum + toCents(item.preco) * item.quantidade, 0) / 100
}

export function cartCount(state: CartState): number {
  return state.items.reduce((sum, item) => sum + item.quantidade, 0)
}
