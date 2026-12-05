import { CircleCheck, Printer, ReceiptText, UtensilsCrossed } from 'lucide-react'
import { useCallback } from 'react'
import { useLocation, useParams } from 'react-router'
import { useApi } from '../../shared/api/useApi'
import { formatDateTime } from '../../shared/lib/formatDate'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { RESTAURANT_NAME } from '../../app/layouts/DeliveryLayout'
import { Badge } from '../../shared/ui/Badge'
import { Button } from '../../shared/ui/Button'
import { ErrorState } from '../../shared/ui/ErrorState'
import { LinkButton } from '../../shared/ui/LinkButton'
import { Skeleton } from '../../shared/ui/Skeleton'
import { getCliente } from '../customers/api'
import { formatEndereco } from '../customers/formatEndereco'
import { getPedido } from './api'
import styles from './OrderPage.module.css'
import { ReorderButton } from './ReorderButton'
import { STATUS_LABEL, STATUS_TONE } from './statusPedido'

const noEmpty = () => false

export function OrderPage() {
  const { id } = useParams()
  const location = useLocation()
  const confirmado = (location.state as { confirmado?: boolean } | null)?.confirmado === true
  const pedidoId = Number(id)

  const fetcher = useCallback(
    async (signal: AbortSignal) => {
      const pedido = await getPedido(pedidoId, signal)
      // RN-007: vale o nome gravado na compra. So sem ele (API antiga) busca o cliente
      // atual, e uma falha nessa busca nao impede o comprovante.
      const nomeCliente =
        pedido.nomeCliente ??
        (await getCliente(pedido.clienteId, signal)
          .then((c) => c.nome)
          .catch(() => null))
      return { pedido, nomeCliente }
    },
    [pedidoId],
  )
  const { state, retry } = useApi(
    Number.isInteger(pedidoId) && pedidoId > 0 ? fetcher : null,
    noEmpty,
  )

  if (state.status === 'idle') {
    return (
      <ErrorState title="Pedido não encontrado" message="O endereço desta página é inválido." />
    )
  }

  if (state.status === 'loading' || state.status === 'empty') {
    return (
      <div aria-busy="true" className={styles.page}>
        <p role="status" className="visually-hidden">
          Carregando pedido…
        </p>
        <Skeleton height={32} width="60%" />
        <Skeleton height={240} />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <ErrorState
        title="Não foi possível abrir o pedido"
        message={state.error.message}
        onRetry={state.error.status === 404 ? undefined : retry}
      />
    )
  }

  const { pedido, nomeCliente } = state.data

  return (
    <div className={styles.page}>
      {confirmado && (
        <div role="status" className={`${styles.success} no-print`}>
          <span className={styles.successIcon}>
            <CircleCheck size={28} aria-hidden="true" />
          </span>
          <div>
            <p className={styles.successTitle}>Pedido confirmado!</p>
            <p>O restaurante já recebeu seu pedido.</p>
          </div>
        </div>
      )}

      <article className={styles.receipt} aria-labelledby="pedido-titulo">
        <p className={`${styles.brand} print-only`}>{RESTAURANT_NAME}</p>
        <header className={styles.header}>
          <h1 id="pedido-titulo" className={styles.title}>
            Pedido nº {pedido.id}
          </h1>
          <Badge tone={STATUS_TONE[pedido.status]}>{STATUS_LABEL[pedido.status]}</Badge>
        </header>

        <dl className={styles.meta}>
          <div>
            <dt>Data e hora</dt>
            <dd>
              <time dateTime={pedido.dataCriacao}>{formatDateTime(pedido.dataCriacao)}</time>
            </dd>
          </div>
          {nomeCliente && (
            <div>
              <dt>Cliente</dt>
              <dd>{nomeCliente}</dd>
            </div>
          )}
          <div>
            <dt>Entrega em</dt>
            <dd>{formatEndereco(pedido.enderecoEntrega)}</dd>
          </div>
        </dl>

        <table className={styles.items}>
          <caption className="visually-hidden">Itens do pedido</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className={styles.num}>
                Qtd.
              </th>
              <th scope="col" className={styles.num}>
                Preço
              </th>
              <th scope="col" className={styles.num}>
                Subtotal
              </th>
            </tr>
          </thead>
          <tbody>
            {pedido.itens.map((item) => (
              <tr key={item.produtoId}>
                <th scope="row">{item.nomeProduto}</th>
                <td className={styles.num}>{item.quantidade}</td>
                <td className={styles.num}>{formatCurrency(item.precoUnitario)}</td>
                <td className={styles.num}>{formatCurrency(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={3}>
                Total
              </th>
              <td className={styles.num}>{formatCurrency(pedido.total)}</td>
            </tr>
          </tfoot>
        </table>
      </article>

      {/* Acoes do pedido em cima, navegacao embaixo; mesma largura para alinharem em grade */}
      <div className={`${styles.actions} no-print`}>
        {pedido.status !== 'CANCELADO' && (
          <ReorderButton pedido={pedido} className={styles.reorderSlot} />
        )}
        <Button onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" />
          Imprimir comprovante
        </Button>
        <LinkButton to="/pedidos" variant="secondary">
          <ReceiptText size={18} aria-hidden="true" />
          Meus pedidos
        </LinkButton>
        <LinkButton to="/" variant="secondary">
          <UtensilsCrossed size={18} aria-hidden="true" />
          Voltar ao cardápio
        </LinkButton>
      </div>
    </div>
  )
}
