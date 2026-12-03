import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import styles from './StateMessage.module.css'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div role="status" className={styles.state}>
      <Icon size={40} aria-hidden="true" className={styles.icon} />
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {action}
    </div>
  )
}
