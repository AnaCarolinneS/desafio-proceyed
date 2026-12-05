import { CupSoda, IceCreamCone, Salad, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { Produto } from '../../shared/api/schemas'
import styles from './ProductCard.module.css'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Entradas: Salad,
  Bebidas: CupSoda,
  Sobremesas: IceCreamCone,
}

// As fotos do cardapio local tem uma copia de 320px (nome-320.webp). Miniaturas e
// cards do celular baixam a menor; o desktop e o detalhe usam a de 640px. URL de
// outra origem (ex.: a API real) segue sem srcset.
const LOCAL_PHOTO = /\/images\/produtos\/[\w-]+\.webp$/

function srcSetFor(url: string): string | undefined {
  if (!LOCAL_PHOTO.test(url)) return undefined
  return `${url.replace(/\.webp$/, '-320.webp')} 320w, ${url} 640w`
}

type ProductImageProps = Pick<Produto, 'nome' | 'categoria' | 'imagemUrl'> & {
  className?: string
  iconSize?: number
  /** Quando o nome ja aparece ao lado: a foto vira enfeite e o leitor de tela nao repete o nome */
  decorative?: boolean
  /** Largura exibida, para o navegador escolher a foto certa no srcset */
  sizes?: string
}

export function ProductImage({
  nome,
  categoria,
  imagemUrl,
  className = styles.media,
  iconSize = 36,
  decorative = false,
  sizes = '(min-width: 600px) 400px, 96px',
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
      srcSet={srcSetFor(imagemUrl)}
      sizes={sizes}
      alt={decorative ? '' : nome}
      width={320}
      height={240}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
