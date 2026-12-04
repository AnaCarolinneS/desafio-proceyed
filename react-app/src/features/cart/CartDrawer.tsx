import { Sheet } from '../../shared/ui/Sheet'
import { CartSummary } from './CartSummary'
import { CheckoutLink } from './CheckoutLink'

type CartDrawerProps = {
  open: boolean
  onClose: () => void
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  return (
    <Sheet open={open} onClose={onClose} label="Carrinho" closeLabel="Fechar carrinho" side>
      <CartSummary action={<CheckoutLink />} />
    </Sheet>
  )
}
