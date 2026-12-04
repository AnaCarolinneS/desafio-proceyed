import { ChevronRight, ReceiptText, UserRound } from 'lucide-react'
import { useCallback, useId, useState } from 'react'
import { Link } from 'react-router'
import type { Pedido } from '../../shared/api/schemas'
import { useApi } from '../../shared/api/useApi'
import { formatDateTime } from '../../shared/lib/formatDate'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { Badge } from '../../shared/ui/Badge'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorState } from '../../shared/ui/ErrorState'
import { LinkButton } from '../../shared/ui/LinkButton'
import { Skeleton } from '../../shared/ui/Skeleton'
import { getClientes } from '../customers/api'
import { readSelectedClienteId, saveSelectedClienteId } from '../customers/selectedCliente'
import { getPedidos } from './api'
import styles from './OrdersPage.module.css'
import { ReorderButton } from './ReorderButton'
import { STATUS_LABEL, STATUS_TONE } from './statusPedido'

const newestFirst = (a: Pedido, b: Pedido) => b.dataCriacao.localeCompare(a.dataCriacao)

export function OrdersPage() {
  const clientes = useApi(getClientes)
  const [clienteId, setClienteId] = useState(readSelectedClienteId)
  const selectId = useId()

  const fetchPedidos = useCallback(
    async (signal: AbortSignal) => (await getPedidos(clienteId!, signal)).sort(newestFirst),
    [clienteId],
  )
  const pedidos = useApi(clienteId === null ? null : fetchPedidos)

  function changeCliente(id: number) {
    setClienteId(id)
    saveSelectedClienteId(id)
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Meus pedidos</h1>

      {clientes.state.status === 'success' && (
        <div className={styles.cliente}>
          <label htmlFor={selectId} className={styles.label}>
            <UserRound size={18} aria-hidden="true" />
            Pedidos de
          </label>
          <select
            id={selectId}
            className={styles.select}
            value={clienteId ?? ''}
            onChange={(event) => changeCliente(Number(event.target.value))}
          >
            {clienteId === null && (
              <option value="" disabled>
                Escolha um cliente
              </option>
            )}
            {clientes.state.data.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nome}
              </option>
            ))}
          </select>
        </div>
      )}

      {clientes.state.status === 'error' && (
        <ErrorState
          title="Não foi possível carregar os clientes"
          message={clientes.state.error.message}
          onRetry={clientes.retry}
        />
      )}

      {clienteId === null && clientes.state.status !== 'error' && (
        <EmptyState
          icon={ReceiptText}
          title="Escolha um cliente"
          description="Selecione acima de quem são os pedidos que você quer ver."
        />
      )}

      {pedidos.state.status === 'loading' && (
        <div aria-busy="true" className={styles.list}>
          <p role="status" className="visually-hidden">
            Carregando pedidos…
          </p>
          <Skeleton height={88} />
          <Skeleton height={88} />
        </div>
      )}

      {pedidos.state.status === 'error' && (
        <ErrorState
          title="Não foi possível carregar os pedidos"
          message={pedidos.state.error.message}
          onRetry={pedidos.retry}
        />
      )}

      {pedidos.state.status === 'empty' && (
        <EmptyState
          icon={ReceiptText}
          title="Nenhum pedido ainda"
          description="Quando você finalizar um pedido, ele aparece aqui."
          action={<LinkButton to="/">Ver cardápio</LinkButton>}
        />
      )}

      {pedidos.state.status === 'success' && (
        <ul className={styles.list}>
          {pedidos.state.data.map((pedido) => {
            const itens = pedido.itens.reduce((sum, item) => sum + item.quantidade, 0)
            return (
              <li key={pedido.id} className={styles.card}>
                <Link to={`/pedidos/${pedido.id}`} className={styles.order}>
                  <span className={styles.top}>
                    <span className={styles.number}>Pedido nº {pedido.id}</span>
                    <Badge tone={STATUS_TONE[pedido.status]}>{STATUS_LABEL[pedido.status]}</Badge>
                  </span>
                  <span className={styles.meta}>
                    <time dateTime={pedido.dataCriacao}>{formatDateTime(pedido.dataCriacao)}</time>
                    {' · '}
                    {itens === 1 ? '1 item' : `${itens} itens`}
                  </span>
                  <span className={styles.bottom}>
                    <span className={styles.total}>{formatCurrency(pedido.total)}</span>
                    <span className={styles.details}>
                      Ver detalhes
                      <ChevronRight size={18} aria-hidden="true" />
                    </span>
                  </span>
                </Link>
                {/* Fora do link: botao dentro de <a> e HTML invalido e confunde leitores de tela */}
                {pedido.status !== 'CANCELADO' && (
                  <div className={styles.reorder}>
                    <ReorderButton pedido={pedido} />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
