import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../../shared/api/httpClient'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { Button } from '../../shared/ui/Button'
import { EmptyState } from '../../shared/ui/EmptyState'
import { LinkButton } from '../../shared/ui/LinkButton'
import { useCart } from '../cart/CartContext'
import { CartSummary } from '../cart/CartSummary'
import { CustomerPicker } from '../customers/CustomerPicker'
import { readSelectedClienteId, saveSelectedClienteId } from '../customers/selectedCliente'
import { createPedido } from '../orders/api'
import styles from './CheckoutPage.module.css'

export function CheckoutPage() {
  const { state, dispatch, total, setLocked } = useCart()
  const navigate = useNavigate()
  const [clienteId, setClienteId] = useState(readSelectedClienteId)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const errorRef = useRef<HTMLParagraphElement>(null)

  if (state.items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Seu carrinho está vazio"
        description="Escolha seus pratos no cardápio para finalizar um pedido."
        action={<LinkButton to="/">Ver cardápio</LinkButton>}
      />
    )
  }

  function selectCliente(id: number) {
    setClienteId(id)
    saveSelectedClienteId(id)
    setError(null)
  }

  async function confirmar() {
    if (clienteId === null) {
      setError('Escolha quem vai receber o pedido antes de confirmar.')
      requestAnimationFrame(() => errorRef.current?.focus())
      return
    }
    setSubmitting(true)
    setLocked(true)
    setError(null)
    try {
      const pedido = await createPedido({
        clienteId,
        itens: state.items.map(({ produtoId, quantidade }) => ({ produtoId, quantidade })),
      })
      // RN-005: so limpa o carrinho depois da resposta positiva da API.
      navigate(`/pedidos/${pedido.id}`, { replace: true, state: { confirmado: true } })
      dispatch({ type: 'clear' })
      setLocked(false)
    } catch (err) {
      setLocked(false)
      // RN-006: o carrinho fica intacto para a pessoa ajustar e tentar de novo.
      setError(err instanceof ApiError ? err.message : 'Não foi possível enviar o pedido.')
      setSubmitting(false)
      requestAnimationFrame(() => errorRef.current?.focus())
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <LinkButton to="/" variant="ghost" className={styles.back}>
          <ArrowLeft size={18} aria-hidden="true" />
          Voltar ao cardápio
        </LinkButton>
        <h1 className={styles.title}>Finalizar pedido</h1>
      </div>

      <div className={styles.layout}>
        <section aria-labelledby="checkout-cliente" className={styles.card}>
          <h2 id="checkout-cliente" className={styles.sectionTitle}>
            Quem vai receber
          </h2>
          {/* fieldset disabled trava a troca de cliente e o cadastro durante o envio */}
          <fieldset disabled={submitting} className={styles.lock}>
            <CustomerPicker selectedId={clienteId} onSelect={selectCliente} />
          </fieldset>
        </section>

        <div className={styles.side}>
          <div className={styles.card}>
            <CartSummary title="Revise os itens" />
          </div>

          {error && (
            <p ref={errorRef} role="alert" tabIndex={-1} className={styles.error}>
              {error}
            </p>
          )}

          <Button
            size="lg"
            fullWidth
            onClick={confirmar}
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? 'Enviando pedido…' : `Confirmar pedido · ${formatCurrency(total)}`}
          </Button>
          <p className={styles.note}>O pagamento é feito na entrega.</p>
        </div>
      </div>
    </div>
  )
}
