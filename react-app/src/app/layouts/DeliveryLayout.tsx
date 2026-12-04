import { ReceiptText } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import { CartButton } from '../../features/cart/CartButton'
import { CartDrawerProvider } from '../../features/cart/CartDrawerProvider'
import { FavoritosLink } from '../../features/favorites/FavoritosLink'
import { Logo } from '../../shared/ui/Logo'
import styles from './DeliveryLayout.module.css'

export const RESTAURANT_NAME = 'Cozinha da Vila'

export function DeliveryLayout() {
  return (
    <CartDrawerProvider>
      <a href="#conteudo" className={`${styles.skipLink} no-print`}>
        Pular para o conteúdo
      </a>
      <header className={`${styles.header} no-print`}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            <Logo />
            {RESTAURANT_NAME}
          </Link>
          <nav aria-label="Principal" className={styles.nav}>
            <FavoritosLink className={styles.navLink} labelClassName={styles.navLabel} />
            <NavLink to="/pedidos" className={styles.navLink}>
              <ReceiptText size={20} aria-hidden="true" />
              <span className={styles.navLabel}>Meus pedidos</span>
            </NavLink>
            <CartButton />
          </nav>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <footer className={`${styles.footer} no-print`}>© 2026 Ana Carolinne Silva da Costa</footer>
    </CartDrawerProvider>
  )
}
