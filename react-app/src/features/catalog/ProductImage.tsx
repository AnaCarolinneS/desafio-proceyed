import { CupSoda, IceCreamCone, Salad, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { Produto } from '../../shared/api/schemas'
import styles from './ProductCard.module.css'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Entradas: Salad,
  Bebidas: CupSoda,
  Sobremesas: IceCreamCone,
}

type ProductImageProps = Pick<Produto, 'nome' | 'categoria' | 'imagemUrl'>

export function ProductImage({ nome, categoria, imagemUrl }: ProductImageProps) {
  const [failed, setFailed] = useState(false)

  // Sem imagem ou com URL quebrada: placeholder com o icone da categoria, sem quebrar o card.
  if (!imagemUrl || failed) {
    const Icon = CATEGORY_ICONS[categoria] ?? UtensilsCrossed
    return (
      <div className={styles.media} aria-hidden="true">
        <Icon size={36} strokeWidth={1.5} />
      </div>
    )
  }

  return (
    <img
      className={styles.media}
      src={imagemUrl}
      alt={nome}
      width={320}
      height={240}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
