import { Ban, Hourglass } from 'lucide-react'
import type { Produto } from '../../shared/api/schemas'
import { cx } from '../../shared/lib/cx'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { Badge } from '../../shared/ui/Badge'
import { AddToCart } from '../cart/AddToCart'
import styles from './ProductCard.module.css'
import { ProductImage } from './ProductImage'

const LOW_STOCK = 5

type ProductCardProps = {
  produto: Produto
}

export function ProductCard({ produto }: ProductCardProps) {
  const available = produto.disponivel && produto.estoque > 0
  const lowStock = available && produto.estoque <= LOW_STOCK

  return (
    <article className={cx(styles.card, !available && styles.unavailable)}>
      <div className={styles.body}>
        <span className={styles.category}>{produto.categoria}</span>
        <h2 className={styles.name}>{produto.nome}</h2>
        <p className={styles.description}>{produto.descricao}</p>
        <div className={styles.footer}>
          <span className={styles.price}>{formatCurrency(produto.preco)}</span>
          {!available && (
            <Badge tone="danger" icon={Ban}>
              Indisponível
            </Badge>
          )}
          {lowStock && (
            <Badge tone="warning" icon={Hourglass}>
              Últimas unidades
            </Badge>
          )}
          <div className={styles.action}>
            <AddToCart produto={produto} />
          </div>
        </div>
      </div>
      <ProductImage
        nome={produto.nome}
        categoria={produto.categoria}
        imagemUrl={produto.imagemUrl}
      />
    </article>
  )
}
