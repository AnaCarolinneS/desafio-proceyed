import { ChevronRight, MapPin } from 'lucide-react'
import { useCallback, useId, useState } from 'react'
import type { Cliente } from '../../shared/api/schemas'
import { useApi } from '../../shared/api/useApi'
import { Sheet } from '../../shared/ui/Sheet'
import { Skeleton } from '../../shared/ui/Skeleton'
import { getCliente } from './api'
import { formatEndereco } from './formatEndereco'
import { MeusDados } from './MeusDados'
import styles from './Saudacao.module.css'
import { readSelectedClienteId } from './selectedCliente'
import { TrocarPerfil } from './TrocarPerfil'

// Personaliza o topo do cardapio para quem ja pediu antes. Sem cliente salvo,
// ou se a busca falhar, nao mostra nada: o cardapio funciona do mesmo jeito.
export function Saudacao() {
  const [clienteId, setClienteId] = useState(readSelectedClienteId)
  const fetcher = useCallback((signal: AbortSignal) => getCliente(clienteId!, signal), [clienteId])
  const { state } = useApi(clienteId ? fetcher : null)
  // Resposta do PUT: mostra os dados novos sem buscar o cliente de novo
  const [editado, setEditado] = useState<Cliente | null>(null)
  const [aberto, setAberto] = useState(false)
  const [aviso, setAviso] = useState('')
  const titleId = useId()

  function trocarPerfil(id: number) {
    setEditado(null)
    setClienteId(id)
  }

  // Mantem o cartao no lugar enquanto carrega (inclusive ao trocar de perfil) para nao "piscar"
  if (state.status === 'loading' && clienteId) {
    return (
      <div className={styles.saudacao} aria-busy="true">
        <span className={styles.icone} aria-hidden="true">
          <MapPin size={20} />
        </span>
        <div className={styles.texto}>
          <Skeleton height={20} width="40%" />
          <Skeleton height={16} width="85%" />
        </div>
      </div>
    )
  }
  if (state.status !== 'success') return null
  const cliente = editado ?? state.data
  const primeiroNome = cliente.nome.split(' ')[0]

  return (
    <div className={styles.saudacao}>
      <button
        type="button"
        className={styles.abrir}
        aria-haspopup="dialog"
        onClick={() => setAberto(true)}
      >
        <span className={styles.icone} aria-hidden="true">
          <MapPin size={20} />
        </span>
        <span className={styles.texto}>
          <span className={styles.nome}>
            Olá, {primeiroNome}!
            <ChevronRight size={16} aria-hidden="true" />
          </span>
          <span className={styles.endereco}>Entregar em {formatEndereco(cliente.endereco)}</span>
        </span>
      </button>
      <div className={styles.trocar}>
        <TrocarPerfil clienteId={clienteId} onChange={trocarPerfil} />
      </div>

      <Sheet
        open={aberto}
        onClose={() => setAberto(false)}
        labelledBy={titleId}
        closeLabel="Fechar meus dados"
      >
        {aberto && (
          <MeusDados
            cliente={cliente}
            titleId={titleId}
            onSaved={(atualizado) => {
              setEditado(atualizado)
              setAviso('Dados atualizados.')
            }}
          />
        )}
      </Sheet>
      <p role="status" className="visually-hidden">
        {aviso}
      </p>
    </div>
  )
}
