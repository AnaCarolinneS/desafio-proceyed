import { createContext, useContext } from 'react'

export type CartDrawerContextValue = {
  open: () => void
  close: () => void
  // Chamado depois de adicionar um item: no desktop mostra o carrinho na hora.
  notifyAdded: () => void
}

export const CartDrawerContext = createContext<CartDrawerContextValue | null>(null)

export function useCartDrawer(): CartDrawerContextValue {
  const value = useContext(CartDrawerContext)
  if (!value) throw new Error('useCartDrawer precisa estar dentro de <CartDrawerProvider>')
  return value
}
