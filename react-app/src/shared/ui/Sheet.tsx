import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import styles from './Sheet.module.css'

type SheetProps = {
  open: boolean
  onClose: () => void
  closeLabel: string
  // Desktop: aba lateral a direita em vez de modal centralizado
  side?: boolean
  children: ReactNode
} & ({ label: string; labelledBy?: never } | { labelledBy: string; label?: never })

// <dialog> nativo com showModal(): prende o foco, fecha no Esc e devolve o foco
// ao botao que abriu, sem precisar de biblioteca. Sobe do rodape no celular e
// vira modal centralizado a partir do tablet.
export function Sheet({
  open,
  onClose,
  closeLabel,
  side = false,
  label,
  labelledBy,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    // O Esc ja fecha o <dialog> nativamente; o clique e so um atalho extra no backdrop.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      className={side ? `${styles.sheet} ${styles.side}` : styles.sheet}
      aria-label={label}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => {
        // Clique no backdrop chega com o proprio <dialog> como alvo
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={styles.content}>
        <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel}>
          <X size={22} aria-hidden="true" />
        </button>
        {open && children}
      </div>
    </dialog>
  )
}
