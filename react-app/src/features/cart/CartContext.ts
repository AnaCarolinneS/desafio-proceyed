import { createContext, useContext, type Dispatch } from 'react'
import type { CartAction, CartState } from './cartReducer'

export type CartContextValue = {
  state: CartState
  dispatch: Dispatch<CartAction>
  total: number
  count: number
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart precisa estar dentro de <CartProvider>')
  return value
}
