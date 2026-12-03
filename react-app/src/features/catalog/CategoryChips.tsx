import styles from './CategoryChips.module.css'

type CategoryChipsProps = {
  categorias: string[]
  selected: string | null
  onSelect: (categoria: string | null) => void
}

export function CategoryChips({ categorias, selected, onSelect }: CategoryChipsProps) {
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
          aria-pressed={selected === value}
          onClick={() => onSelect(value)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
