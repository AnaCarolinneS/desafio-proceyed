import { MapPin } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useApi } from '../../shared/api/useApi'
import { getCliente } from './api'
import { formatEndereco } from './formatEndereco'
import styles from './Saudacao.module.css'
import { readSelectedClienteId } from './selectedCliente'

// Personaliza o topo do cardapio para quem ja pediu antes. Sem cliente salvo,
// ou se a busca falhar, nao mostra nada: o cardapio funciona do mesmo jeito.
export function Saudacao() {
  const [clienteId] = useState(readSelectedClienteId)
  const fetcher = useCallback((signal: AbortSignal) => getCliente(clienteId!, signal), [clienteId])
  const { state } = useApi(clienteId ? fetcher : null)

  if (state.status !== 'success') return null
  const cliente = state.data
  const primeiroNome = cliente.nome.split(' ')[0]

  return (
    <div className={styles.saudacao}>
      <p className={styles.nome}>Olá, {primeiroNome}!</p>
      <p className={styles.endereco}>
        <MapPin size={16} aria-hidden="true" />
        <span>Entregar em {formatEndereco(cliente.endereco)}</span>
      </p>
    </div>
  )
}
