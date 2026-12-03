import { Link, Outlet } from 'react-router'
import styles from './DeliveryLayout.module.css'

export const RESTAURANT_NAME = 'Cozinha da Vila'

export function DeliveryLayout() {
  return (
    <>
      <a href="#conteudo" className={styles.skipLink}>
        Pular para o conteúdo
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            {RESTAURANT_NAME}
          </Link>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
    </>
  )
}
