import { ShoppingBag } from 'lucide-react'
import { useCart } from './CartContext'
import { useCartDrawer } from './CartDrawerContext'
import styles from './CartButton.module.css'

export function CartButton() {
  const { count } = useCart()
  const drawer = useCartDrawer()

  return (
    <button
      type="button"
      className={styles.button}
      onClick={drawer.open}
      aria-haspopup="dialog"
      aria-label={
        count === 0 ? 'Carrinho vazio' : `Carrinho, ${count === 1 ? '1 item' : `${count} itens`}`
      }
    >
      <ShoppingBag size={20} aria-hidden="true" />
      <span className={styles.label}>Carrinho</span>
      {count > 0 && (
        // key muda a cada item: o React recria o elemento e a animacao roda de novo
        <span key={count} className={styles.count} aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  )
}
