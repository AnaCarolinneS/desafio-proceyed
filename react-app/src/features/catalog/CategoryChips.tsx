import { Heart } from 'lucide-react'
import styles from './CategoryChips.module.css'

type CategoryChipsProps = {
  categorias: string[]
  selected: string | null
  favoritos: boolean
  onSelect: (categoria: string | null) => void
  onSelectFavoritos: () => void
}

export function CategoryChips({
  categorias,
  selected,
  favoritos,
  onSelect,
  onSelectFavoritos,
}: CategoryChipsProps) {
  const options: Array<{ label: string; value: string | null }> = [
    { label: 'Todas', value: null },
    ...categorias.map((categoria) => ({ label: categoria, value: categoria })),
  ]

  return (
    <div role="group" aria-label="Filtrar por categoria" className={styles.chips}>
      {options.map(({ label, value }) => (
        <button
          key={label}
          type="button"
          className={styles.chip}
          aria-pressed={!favoritos && selected === value}
          onClick={() => onSelect(value)}
        >
          {label}
        </button>
      ))}
      <button
        type="button"
        className={styles.chip}
        aria-pressed={favoritos}
        onClick={onSelectFavoritos}
      >
        <Heart size={16} aria-hidden="true" fill={favoritos ? 'currentColor' : 'none'} />
        Favoritos
      </button>
    </div>
  )
}
