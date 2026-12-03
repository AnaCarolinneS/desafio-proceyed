import { RotateCcw, TriangleAlert } from 'lucide-react'
import { Button } from './Button'
import styles from './StateMessage.module.css'

type ErrorStateProps = {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState({ title = 'Algo deu errado', message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className={`${styles.state} ${styles.error}`}>
      <TriangleAlert size={40} aria-hidden="true" className={styles.icon} />
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          <RotateCcw size={18} aria-hidden="true" />
          Tentar novamente
        </Button>
      )}
    </div>
  )
}
