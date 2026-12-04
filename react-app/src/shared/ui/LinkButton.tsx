import { Link, type LinkProps } from 'react-router'
import { cx } from '../lib/cx'
import styles from './Button.module.css'

type LinkButtonProps = LinkProps & {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'md' | 'lg'
  fullWidth?: boolean
}

// Navegacao continua sendo <a> (abre em nova aba, aparece como link para leitores de tela),
// so com a aparencia do Button.
export function LinkButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={cx(
        styles.button,
        styles.link,
        styles[variant],
        size === 'lg' && styles.lg,
        fullWidth && styles.fullWidth,
        className,
      )}
      {...props}
    />
  )
}
