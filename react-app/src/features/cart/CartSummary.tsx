import { ShoppingBag } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { useCart } from './CartContext'
import { itemSubtotal } from './cartReducer'
import styles from './CartSummary.module.css'
import { Stepper } from './Stepper'

type CartSummaryProps = {
  title?: string
  // Acao principal (ex.: ir para o checkout), mostrada so quando ha itens
  action?: ReactNode
}

export function CartSummary({ title = 'Seu pedido', action }: CartSummaryProps) {
  const { state, dispatch, total } = useCart()
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className={styles.summary}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>

      {state.items.length === 0 ? (
        <div className={styles.empty}>
          <ShoppingBag size={32} aria-hidden="true" />
          <p>Seu carrinho está vazio.</p>
          <p className={styles.hint}>Adicione pratos do cardápio para montar o pedido.</p>
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {state.items.map((item) => (
              <li key={item.produtoId} className={styles.item}>
                <div className={styles.info}>
                  <span className={styles.name}>{item.nome}</span>
                  <span className={styles.unit}>{formatCurrency(item.preco)} cada</span>
                </div>
                <span className={styles.subtotal}>{formatCurrency(itemSubtotal(item))}</span>
                <Stepper
                  label={item.nome}
                  value={item.quantidade}
                  max={item.estoque}
                  onChange={(quantidade) =>
                    dispatch({ type: 'setQuantity', produtoId: item.produtoId, quantidade })
                  }
                />
              </li>
            ))}
          </ul>
          <div className={styles.total}>
            <span>Total</span>
            <span className={styles.totalValue}>{formatCurrency(total)}</span>
          </div>
          <p className={styles.hint}>
            O valor final é confirmado pelo restaurante ao fechar o pedido.
          </p>
          {action}
        </>
      )}
    </section>
  )
}
