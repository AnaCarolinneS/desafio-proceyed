import { Ban, Hourglass } from 'lucide-react'
import type { Produto } from '../../shared/api/schemas'
import { cx } from '../../shared/lib/cx'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { Badge } from '../../shared/ui/Badge'
import { AddToCart } from '../cart/AddToCart'
import { FavoriteButton } from '../favorites/FavoriteButton'
import styles from './ProductCard.module.css'
import { ProductImage } from './ProductImage'
import { LOW_STOCK } from './stock'

type ProductCardProps = {
  produto: Produto
  onOpen: (produto: Produto) => void
}

export function ProductCard({ produto, onOpen }: ProductCardProps) {
  const available = produto.disponivel && produto.estoque > 0
  const lowStock = available && produto.estoque <= LOW_STOCK

  return (
    <article className={cx(styles.card, !available && styles.unavailable)}>
      <div className={styles.body}>
        <span className={styles.category}>{produto.categoria}</span>
        <h2 className={styles.name}>
          <button
            type="button"
            className={styles.open}
            aria-haspopup="dialog"
            onClick={() => onOpen(produto)}
          >
            {produto.nome}
          </button>
        </h2>
        <p className={styles.description}>{produto.descricao}</p>
      </div>
      <ProductImage
        nome={produto.nome}
        categoria={produto.categoria}
        imagemUrl={produto.imagemUrl}
      />
      <div className={styles.footer}>
        <span className={styles.price}>{formatCurrency(produto.preco)}</span>
        {lowStock && (
          <span className={styles.stock}>
            <Badge tone="warning" icon={Hourglass}>
              Últimas unidades
            </Badge>
          </span>
        )}
        {/* Indisponivel ocupa o lugar do botao: quem bate o olho ali ja ve por que nao da para pedir */}
        <div className={styles.action}>
          {available ? (
            <AddToCart produto={produto} />
          ) : (
            <Badge tone="danger" icon={Ban}>
              Indisponível
            </Badge>
          )}
        </div>
      </div>
      <FavoriteButton produtoId={produto.id} nome={produto.nome} className={styles.favorite} />
    </article>
  )
}
