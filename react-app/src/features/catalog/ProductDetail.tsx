import { Ban, Hourglass, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import type { Produto } from '../../shared/api/schemas'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { Badge } from '../../shared/ui/Badge'
import { Button } from '../../shared/ui/Button'
import { useCart } from '../cart/CartContext'
import { Stepper } from '../cart/Stepper'
import { FavoriteButton } from '../favorites/FavoriteButton'
import { LOW_STOCK } from './stock'
import styles from './ProductDetail.module.css'
import { ProductImage } from './ProductImage'

export const PRODUCT_DETAIL_TITLE_ID = 'detalhe-produto-titulo'

type ProductDetailProps = {
  produto: Produto
  onAdded: (produto: Produto, quantidade: number) => void
}

// Usa o produto que ja veio na listagem: abrir o detalhe nao precisa de outra requisicao.
export function ProductDetail({ produto, onAdded }: ProductDetailProps) {
  const { state, dispatch } = useCart()
  const noCarrinho = state.items.find((item) => item.produtoId === produto.id)?.quantidade ?? 0
  const disponivel = produto.disponivel && produto.estoque > 0
  const restante = Math.max(produto.estoque - noCarrinho, 0)
  const [quantidade, setQuantidade] = useState(1)

  function adicionar() {
    dispatch({ type: 'add', produto, quantidade })
    onAdded(produto, quantidade)
  }

  return (
    <article className={styles.detail}>
      <ProductImage
        nome={produto.nome}
        categoria={produto.categoria}
        imagemUrl={produto.imagemUrl}
        className={styles.media}
        iconSize={56}
        sizes="(min-width: 600px) 560px, 100vw"
      />

      <div className={styles.body}>
        <span className={styles.category}>{produto.categoria}</span>
        <div className={styles.titleRow}>
          <h2 id={PRODUCT_DETAIL_TITLE_ID} className={styles.name}>
            {produto.nome}
          </h2>
          <FavoriteButton produtoId={produto.id} nome={produto.nome} />
        </div>
        <p className={styles.description}>{produto.descricao}</p>

        <div className={styles.priceRow}>
          <span className={styles.price}>{formatCurrency(produto.preco)}</span>
          {!disponivel && (
            <Badge tone="danger" icon={Ban}>
              Indisponível
            </Badge>
          )}
          {disponivel && produto.estoque <= LOW_STOCK && (
            <Badge tone="warning" icon={Hourglass}>
              {produto.estoque === 1 ? 'Resta 1 unidade' : `Restam ${produto.estoque} unidades`}
            </Badge>
          )}
        </div>

        {!disponivel && (
          <p className={styles.notice}>
            Este prato não está disponível no momento. Que tal escolher outro do cardápio?
          </p>
        )}

        {disponivel && noCarrinho > 0 && (
          <p className={styles.inCart}>
            <ShoppingBag size={16} aria-hidden="true" />
            {noCarrinho === 1 ? '1 unidade já está' : `${noCarrinho} unidades já estão`} no seu
            carrinho.
          </p>
        )}

        {disponivel && restante === 0 && (
          <p className={styles.notice}>Você já tem todo o estoque deste prato no carrinho.</p>
        )}

        {disponivel && restante > 0 && (
          <div className={styles.actions}>
            <Stepper
              label={produto.nome}
              value={Math.min(quantidade, restante)}
              max={restante}
              min={1}
              onChange={setQuantidade}
            />
            <Button size="lg" className={styles.add} onClick={adicionar}>
              Adicionar · {formatCurrency(produto.preco * Math.min(quantidade, restante))}
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}
