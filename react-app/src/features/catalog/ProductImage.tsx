import { CupSoda, IceCreamCone, Salad, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { Produto } from '../../shared/api/schemas'
import styles from './ProductCard.module.css'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Entradas: Salad,
  Bebidas: CupSoda,
  Sobremesas: IceCreamCone,
}

type ProductImageProps = Pick<Produto, 'nome' | 'categoria' | 'imagemUrl'> & {
  className?: string
  iconSize?: number
}

export function ProductImage({
  nome,
  categoria,
  imagemUrl,
  className = styles.media,
  iconSize = 36,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false)

  // Sem imagem ou com URL quebrada: placeholder com o icone da categoria, sem quebrar o card.
  if (!imagemUrl || failed) {
    const Icon = CATEGORY_ICONS[categoria] ?? UtensilsCrossed
    return (
      <div className={className} aria-hidden="true">
        <Icon size={iconSize} strokeWidth={1.5} />
      </div>
    )
  }

  return (
    <img
      className={className}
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
