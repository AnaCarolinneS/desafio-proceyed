import { Heart } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { useFavoritos } from './favoritesStore'
import styles from './FavoritosLink.module.css'

type FavoritosLinkProps = {
  className: string
  labelClassName: string
}

// Atalho para o cardapio ja filtrado: o filtro vive na URL, entao basta um link.
export function FavoritosLink({ className, labelClassName }: FavoritosLinkProps) {
  const favoritos = useFavoritos()
  const { pathname, search } = useLocation()
  const ativo = pathname === '/' && new URLSearchParams(search).get('favoritos') === '1'
  const total = favoritos.size

  return (
    <Link
      to="/?favoritos=1"
      className={className}
      aria-current={ativo ? 'page' : undefined}
      aria-label={total === 0 ? 'Favoritos' : `Favoritos, ${total}`}
    >
      <Heart
        size={20}
        aria-hidden="true"
        className={styles.heart}
        fill={total > 0 ? 'currentColor' : 'none'}
      />
      <span className={labelClassName}>Favoritos</span>
    </Link>
  )
}
