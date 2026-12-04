import { ShoppingBag } from 'lucide-react'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { useCart } from './CartContext'
import styles from './CartBar.module.css'

type CartBarProps = {
  onOpen: () => void
}

export function CartBar({ onOpen }: CartBarProps) {
  const { count, total } = useCart()
  if (count === 0) return null

  return (
    <div className={styles.bar} data-cart-bar>
      <button type="button" className={styles.button} onClick={onOpen} aria-haspopup="dialog">
        <span key={count} className={styles.count}>
          <ShoppingBag size={20} aria-hidden="true" />
          {count === 1 ? '1 item' : `${count} itens`}
        </span>
        <span>Ver carrinho</span>
        <span className={styles.total}>{formatCurrency(total)}</span>
      </button>
    </div>
  )
}
