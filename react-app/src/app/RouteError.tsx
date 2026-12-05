import { RotateCcw, TriangleAlert } from 'lucide-react'
import { Button } from '../shared/ui/Button'
import { LinkButton } from '../shared/ui/LinkButton'
import styles from '../shared/ui/StateMessage.module.css'
import page from './RouteError.module.css'

// Ultima barreira: um erro inesperado na renderizacao mostra esta tela em vez
// da pagina de erro padrao do React Router. O carrinho fica salvo no localStorage.
export function RouteError() {
  return (
    <main className={page.page}>
      <div role="alert" className={`${styles.state} ${styles.error}`}>
        <TriangleAlert size={40} aria-hidden="true" className={styles.icon} />
        <h1 className={styles.title}>Algo deu errado</h1>
        <p className={styles.description}>
          Não foi possível mostrar esta página. Seu carrinho continua salvo.
        </p>
        <div className={page.actions}>
          <Button variant="secondary" onClick={() => window.location.reload()}>
            <RotateCcw size={18} aria-hidden="true" />
            Recarregar
          </Button>
          <LinkButton to="/" reloadDocument>
            Voltar ao cardápio
          </LinkButton>
        </div>
      </div>
    </main>
  )
}
