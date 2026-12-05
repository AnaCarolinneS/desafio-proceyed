import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { readStorage, removeStorage, writeStorage } from '../../shared/lib/storage'
import { CartContext } from './CartContext'
import {
  cartCount,
  cartReducer,
  cartStateSchema,
  cartTotal,
  emptyCart,
  type CartAction,
} from './cartReducer'

export const CART_STORAGE_KEY = 'proceyed:cart'

type CartProviderProps = {
  children: ReactNode
  // O totem e compartilhado: o carrinho vive so em memoria e some ao recarregar.
  persist?: boolean
}

export function CartProvider({ children, persist = true }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, persist, (shouldPersist) =>
    shouldPersist ? (readStorage(CART_STORAGE_KEY, cartStateSchema) ?? emptyCart) : emptyCart,
  )

  useEffect(() => {
    if (!persist) return
    if (state.items.length === 0) removeStorage(CART_STORAGE_KEY)
    else writeStorage(CART_STORAGE_KEY, state)
  }, [persist, state])

  const [locked, setLocked] = useState(false)
  // Com o pedido em envio, so "clear" passa (o sucesso limpa o carrinho). Qualquer outra
  // mudanca, de qualquer tela, criaria diferenca entre o enviado e o mostrado.
  const guardedDispatch = useCallback(
    (action: CartAction) => {
      if (locked && action.type !== 'clear') return
      dispatch(action)
    },
    [locked],
  )

  const value = useMemo(
    () => ({
      state,
      dispatch: guardedDispatch,
      total: cartTotal(state),
      count: cartCount(state),
      locked,
      setLocked,
    }),
    [state, guardedDispatch, locked],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
