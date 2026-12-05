import { MapPinOff } from 'lucide-react'
import { LinkButton } from '../shared/ui/LinkButton'
import styles from '../shared/ui/StateMessage.module.css'

export function NotFoundPage() {
  return (
    <div className={styles.state}>
      <MapPinOff size={40} aria-hidden="true" className={styles.icon} />
      <h1 className={styles.title}>Página não encontrada</h1>
      <p className={styles.description}>
        O endereço pode estar digitado errado ou a página não existe mais.
      </p>
      <LinkButton to="/">Ver cardápio</LinkButton>
    </div>
  )
}
