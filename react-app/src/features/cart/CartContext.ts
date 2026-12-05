import { createContext, useContext, type Dispatch } from 'react'
import type { CartAction, CartState } from './cartReducer'

export type CartContextValue = {
  state: CartState
  dispatch: Dispatch<CartAction>
  total: number
  count: number
  // Congelado enquanto o pedido e enviado: o que esta na tela e o que foi enviado
  locked: boolean
  setLocked: (locked: boolean) => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart precisa estar dentro de <CartProvider>')
  return value
}
