import { LinkButton } from '../../shared/ui/LinkButton'

export function CheckoutLink() {
  return (
    <LinkButton to="/checkout" size="lg" fullWidth>
      Finalizar pedido
    </LinkButton>
  )
}
