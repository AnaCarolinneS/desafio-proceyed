import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import type { Pedido } from '../../shared/api/schemas'
import { ApiError } from '../../shared/api/httpClient'
import { Button } from '../../shared/ui/Button'
import { LinkButton } from '../../shared/ui/LinkButton'
import { useCart } from '../cart/CartContext'
import { getProdutos } from '../catalog/api'
import { describeReorder, planReorder } from './reorder'
import styles from './ReorderButton.module.css'

type Resultado = { tipo: 'ok' | 'erro'; texto: string; adicionou: boolean }

export function ReorderButton({ pedido }: { pedido: Pedido }) {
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
    <div className={`${styles.reorder} no-print`}>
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
          <>
            <p className={resultado.tipo === 'erro' ? styles.erro : undefined}>{resultado.texto}</p>
            {resultado.adicionou && (
              <LinkButton to="/checkout" variant="ghost">
                Revisar e finalizar
              </LinkButton>
            )}
          </>
        )}
      </div>
    </div>
  )
}
