import { ArrowRight } from 'lucide-react'
import { LinkButton } from '../../shared/ui/LinkButton'

export function CheckoutLink() {
  return (
    <LinkButton to="/checkout" size="lg" fullWidth>
      Finalizar pedido
      <ArrowRight size={20} aria-hidden="true" />
    </LinkButton>
  )
}
