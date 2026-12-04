import { Heart } from 'lucide-react'
import { useState } from 'react'
import { cx } from '../../shared/lib/cx'
import styles from './FavoriteButton.module.css'
import { toggleFavorito, useFavoritos } from './favoritesStore'

type FavoriteButtonProps = {
  produtoId: number
  nome: string
  className?: string
}

export function FavoriteButton({ produtoId, nome, className }: FavoriteButtonProps) {
  const favorito = useFavoritos().has(produtoId)
  // So anima no clique de quem favoritou; itens ja favoritos ao carregar ficam parados
  const [curtiu, setCurtiu] = useState(false)

  return (
    <button
      type="button"
      className={cx(styles.button, favorito && styles.active, curtiu && styles.liked, className)}
      aria-pressed={favorito}
      aria-label={`Favoritar ${nome}`}
      title={favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      onClick={() => setCurtiu(toggleFavorito(produtoId))}
      onAnimationEnd={() => setCurtiu(false)}
    >
      <Heart size={20} aria-hidden="true" fill={favorito ? 'currentColor' : 'none'} />
    </button>
  )
}
