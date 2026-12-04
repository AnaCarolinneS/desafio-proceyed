import { ArrowRight, CircleAlert, CircleCheck, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import type { Pedido } from '../../shared/api/schemas'
import { cx } from '../../shared/lib/cx'
import { ApiError } from '../../shared/api/httpClient'
import { Button } from '../../shared/ui/Button'
import { LinkButton } from '../../shared/ui/LinkButton'
import { useCart } from '../cart/CartContext'
import { getProdutos } from '../catalog/api'
import { describeReorder, planReorder } from './reorder'
import styles from './ReorderButton.module.css'

type Resultado = { tipo: 'ok' | 'erro'; texto: string; adicionou: boolean }

type ReorderButtonProps = {
  pedido: Pedido
  className?: string
}

export function ReorderButton({ pedido, className }: ReorderButtonProps) {
  const { state, dispatch } = useCart()
  const [loading, setLoading] = useState(false)
  const [resultado, setResultado] = useState<Resultado | null>(null)

  async function pedirDeNovo() {
    if (loading) return
    setLoading(true)
    setResultado(null)
    try {
      const plan = planReorder(pedido, await getProdutos(), state)
      for (const { produto, quantidade } of plan.adicionar) {
        dispatch({ type: 'add', produto, quantidade })
      }
      setResultado({
        tipo: 'ok',
        texto: describeReorder(plan),
        adicionou: plan.adicionar.length > 0,
      })
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Tente novamente.'
      setResultado({
        tipo: 'erro',
        texto: `Não foi possível consultar o cardápio. ${message}`,
        adicionou: false,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cx(styles.reorder, 'no-print', className)}>
      <Button
        variant="secondary"
        onClick={pedirDeNovo}
        aria-disabled={loading}
        aria-label={`Pedir de novo os itens do pedido nº ${pedido.id}`}
      >
        <RotateCcw size={18} aria-hidden="true" />
        {loading ? 'Adicionando…' : 'Pedir de novo'}
      </Button>
      <div role="status" className={styles.status}>
        {resultado && (
          <div className={cx(styles.faixa, resultado.tipo === 'erro' ? styles.erro : styles.ok)}>
            <p className={styles.texto}>
              {resultado.tipo === 'erro' ? (
                <CircleAlert size={20} aria-hidden="true" />
              ) : (
                <CircleCheck size={20} aria-hidden="true" />
              )}
              {resultado.texto}
            </p>
            {resultado.adicionou && (
              <LinkButton to="/checkout" className={styles.finalizar}>
                Revisar e finalizar
                <ArrowRight size={18} aria-hidden="true" />
              </LinkButton>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
