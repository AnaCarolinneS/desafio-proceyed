import { ReceiptText } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import styles from './DeliveryLayout.module.css'

export const RESTAURANT_NAME = 'Cozinha da Vila'

export function DeliveryLayout() {
  return (
    <>
      <a href="#conteudo" className={`${styles.skipLink} no-print`}>
        Pular para o conteúdo
      </a>
      <header className={`${styles.header} no-print`}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            {RESTAURANT_NAME}
          </Link>
          <nav aria-label="Principal">
            <NavLink to="/pedidos" className={styles.navLink}>
              <ReceiptText size={20} aria-hidden="true" />
              Meus pedidos
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
    </>
  )
}
