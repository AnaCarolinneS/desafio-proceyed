import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { CartSummary } from './CartSummary'
import { CheckoutLink } from './CheckoutLink'
import styles from './CartDrawer.module.css'

type CartDrawerProps = {
  open: boolean
  onClose: () => void
}

// <dialog> nativo com showModal(): prende o foco, fecha no Esc e devolve o foco
// ao botao que abriu, sem precisar de biblioteca.
export function CartDrawer({ open, onClose }: CartDrawerProps) {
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
      className={styles.drawer}
      aria-label="Carrinho"
      onClose={onClose}
      onClick={(event) => {
        // Clique no backdrop chega com o proprio <dialog> como alvo
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={styles.content}>
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Fechar carrinho"
        >
          <X size={22} aria-hidden="true" />
        </button>
        <CartSummary action={<CheckoutLink />} />
      </div>
    </dialog>
  )
}
