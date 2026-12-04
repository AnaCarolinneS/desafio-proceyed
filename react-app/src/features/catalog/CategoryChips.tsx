import { ChevronLeft, ChevronRight, Heart } from 'lucide-react'
import { useEffect } from 'react'
import { useScrollArrows } from '../../shared/lib/useScrollArrows'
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
  const { lista, setLista, inicio, fim, medir, rolar } = useScrollArrows<HTMLDivElement>(categorias)

  // Filtro escolhido fora da faixa (coracao do header, link direto): centraliza o
  // chip ativo para ele nao ficar escondido atras das setas.
  useEffect(() => {
    const ativo = lista?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!lista || !ativo) return
    const left = ativo.offsetLeft - (lista.clientWidth - ativo.offsetWidth) / 2
    lista.scrollTo?.({ left, behavior: 'smooth' })
  }, [lista, selected, favoritos])

  return (
    <div className={styles.carousel}>
      {!inicio && (
        <button
          type="button"
          className={`${styles.arrow} ${styles.prev}`}
          aria-label="Ver categorias anteriores"
          onClick={() => rolar(-1)}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
      )}
      <div
        ref={setLista}
        role="group"
        aria-label="Filtrar por categoria"
        className={styles.chips}
        onScroll={medir}
      >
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
      {!fim && (
        <button
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          aria-label="Ver mais categorias"
          onClick={() => rolar(1)}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
