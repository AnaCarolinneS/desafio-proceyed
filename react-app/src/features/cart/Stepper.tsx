import { Minus, Plus, Trash2 } from 'lucide-react'
import type { Ref } from 'react'
import styles from './Stepper.module.css'

type StepperProps = {
  label: string
  value: number
  max: number
  // 0: no 1 o botao vira lixeira e remove (carrinho). 1: so escolhe quantidade (detalhe).
  min?: 0 | 1
  onChange: (value: number) => void
  disabled?: boolean
  incrementRef?: Ref<HTMLButtonElement>
  decrementRef?: Ref<HTMLButtonElement>
}

// Sem input numerico de proposito: evita valores invalidos (RN-001) e funciona melhor no toque.
export function Stepper({
  label,
  value,
  max,
  min = 0,
  onChange,
  disabled = false,
  incrementRef,
  decrementRef,
}: StepperProps) {
  const atMax = disabled || value >= max
  const atMin = disabled || (min === 1 && value <= 1)
  const removes = min === 0 && value === 1

  return (
    <div role="group" aria-label={`Quantidade de ${label}`} className={styles.stepper}>
      <button
        ref={decrementRef}
        type="button"
        className={styles.button}
        aria-label={removes ? `Remover ${label}` : `Diminuir ${label}`}
        aria-disabled={atMin}
        onClick={() => {
          if (!atMin) onChange(value - 1)
        }}
      >
        {removes ? <Trash2 size={18} aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}
      </button>
      <span className={styles.value} aria-live="polite">
        {value}
        <span className="visually-hidden">{value === 1 ? ' unidade' : ' unidades'}</span>
      </span>
      {/* aria-disabled em vez de disabled: um botao desabilitado perde o foco do teclado */}
      <button
        ref={incrementRef}
        type="button"
        className={styles.button}
        aria-label={`Aumentar ${label}`}
        aria-disabled={atMax}
        title={atMax && !disabled ? 'Quantidade máxima em estoque' : undefined}
        onClick={() => {
          if (!atMax) onChange(value + 1)
        }}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  )
}
