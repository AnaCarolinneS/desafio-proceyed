import { Search, X } from 'lucide-react'
import { useId, useRef } from 'react'
import styles from './SearchBar.module.css'

type SearchBarProps = {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className={styles.field} role="search">
      <label htmlFor={id} className="visually-hidden">
        Buscar no cardápio
      </label>
      <Search size={20} aria-hidden="true" className={styles.icon} />
      <input
        ref={inputRef}
        id={id}
        type="search"
        className={styles.input}
        placeholder="Buscar pratos e bebidas"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button
          type="button"
          className={styles.clear}
          aria-label="Limpar busca"
          onClick={() => {
            onChange('')
            inputRef.current?.focus()
          }}
        >
          <X size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
