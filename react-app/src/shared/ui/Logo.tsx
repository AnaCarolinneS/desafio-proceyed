import { ChefHat } from 'lucide-react'
import { cx } from '../lib/cx'
import styles from './Logo.module.css'

type LogoProps = {
  size?: 'sm' | 'lg'
  className?: string
}

// Decorativo: quem usa o logo sempre mostra o nome do restaurante ao lado.
export function Logo({ size = 'sm', className }: LogoProps) {
  return (
    <span className={cx(styles.logo, styles[size], className)} aria-hidden="true">
      <ChefHat />
    </span>
  )
}
