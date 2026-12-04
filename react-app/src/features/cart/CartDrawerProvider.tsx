import { useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { CartDrawer } from './CartDrawer'
import { CartDrawerContext } from './CartDrawerContext'

// Mesmo breakpoint do CSS em que o carrinho vira aba lateral.
const DESKTOP_QUERY = '(min-width: 1024px)'

export function CartDrawerProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  // Guarda em qual pagina a aba foi aberta: ao navegar (ex.: "Finalizar pedido") ela fecha sozinha.
  const [openAt, setOpenAt] = useState<string | null>(null)
  const isOpen = openAt === pathname

  const value = useMemo(
    () => ({
      open: () => setOpenAt(pathname),
      close: () => setOpenAt(null),
      // No celular a CartBar ja aparece no rodape; abrir o painel ali atrapalharia a navegacao.
      notifyAdded: () => {
        if (window.matchMedia?.(DESKTOP_QUERY).matches) setOpenAt(pathname)
      },
    }),
    [pathname],
  )

  return (
    <CartDrawerContext.Provider value={value}>
      {children}
      <CartDrawer open={isOpen} onClose={value.close} />
    </CartDrawerContext.Provider>
  )
}
