import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useApi } from '../../shared/api/useApi'
import { Button } from '../../shared/ui/Button'
import { ErrorState } from '../../shared/ui/ErrorState'
import { Skeleton } from '../../shared/ui/Skeleton'
import { getClientes } from './api'
import { CustomerForm } from './CustomerForm'
import styles from './CustomerPicker.module.css'
import { formatEndereco } from './formatEndereco'

type CustomerPickerProps = {
  selectedId: number | null
  onSelect: (id: number) => void
  legend?: string
}

export function CustomerPicker({
  selectedId,
  onSelect,
  legend = 'Escolha quem vai receber o pedido',
}: CustomerPickerProps) {
  const { state, retry } = useApi(getClientes)
  const [creating, setCreating] = useState(false)

  if (state.status === 'loading' || state.status === 'idle') {
    return (
      <div aria-busy="true" className={styles.list}>
        <p role="status" className="visually-hidden">
          Carregando clientes…
        </p>
        <Skeleton height={72} />
        <Skeleton height={72} />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <ErrorState
        title="Não foi possível carregar os clientes"
        message={state.error.message}
        onRetry={retry}
      />
    )
  }

  const clientes = state.status === 'success' ? state.data : []

  if (creating || clientes.length === 0) {
    return (
      <CustomerForm
        onCancel={clientes.length > 0 ? () => setCreating(false) : undefined}
        onSaved={(cliente) => {
          setCreating(false)
          onSelect(cliente.id)
          retry()
        }}
      />
    )
  }

  return (
    <div className={styles.picker}>
      <fieldset className={styles.list}>
        <legend className="visually-hidden">{legend}</legend>
        {clientes.map((cliente) => (
          <label key={cliente.id} className={styles.option}>
            <input
              type="radio"
              name="cliente"
              value={cliente.id}
              checked={selectedId === cliente.id}
              onChange={() => onSelect(cliente.id)}
              className={styles.radio}
            />
            <span className={styles.info}>
              <span className={styles.name}>{cliente.nome}</span>
              <span className={styles.detail}>{formatEndereco(cliente.endereco)}</span>
              <span className={styles.detail}>{cliente.telefone}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <Button variant="secondary" onClick={() => setCreating(true)}>
        <UserPlus size={18} aria-hidden="true" />
        Cadastrar novo cliente
      </Button>
    </div>
  )
}
