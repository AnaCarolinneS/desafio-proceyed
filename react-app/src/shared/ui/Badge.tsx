import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import styles from './Badge.module.css'

type BadgeProps = {
  tone?: 'neutral' | 'success' | 'warning' | 'danger'
  icon?: LucideIcon
  children: ReactNode
}

// Status nunca e comunicado so pela cor: o texto e obrigatorio e o icone reforca.
export function Badge({ tone = 'neutral', icon: Icon, children }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </span>
  )
}
