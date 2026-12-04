import { Pencil } from 'lucide-react'
import { useState } from 'react'
import type { Cliente } from '../../shared/api/schemas'
import { Button } from '../../shared/ui/Button'
import { CustomerForm } from './CustomerForm'
import { formatEndereco } from './formatEndereco'
import styles from './MeusDados.module.css'

type MeusDadosProps = {
  cliente: Cliente
  titleId: string
  onSaved: (cliente: Cliente) => void
}

export function MeusDados({ cliente, titleId, onSaved }: MeusDadosProps) {
  const [editando, setEditando] = useState(false)

  return (
    <>
      <h2 id={titleId} className={styles.title}>
        {editando ? 'Editar meus dados' : 'Meus dados'}
      </h2>
      {editando ? (
        <CustomerForm
          cliente={cliente}
          onCancel={() => setEditando(false)}
          onSaved={(atualizado) => {
            setEditando(false)
            onSaved(atualizado)
          }}
        />
      ) : (
        <>
          <dl className={styles.dados}>
            <div>
              <dt>Nome</dt>
              <dd>{cliente.nome}</dd>
            </div>
            <div>
              <dt>Telefone</dt>
              <dd>{cliente.telefone}</dd>
            </div>
            <div>
              <dt>E-mail</dt>
              <dd>{cliente.email}</dd>
            </div>
            <div>
              <dt>Endereço de entrega</dt>
              <dd>
                {formatEndereco(cliente.endereco)} · CEP {cliente.endereco.cep}
              </dd>
            </div>
          </dl>
          <Button variant="secondary" onClick={() => setEditando(true)}>
            <Pencil size={18} aria-hidden="true" />
            Editar dados
          </Button>
        </>
      )}
    </>
  )
}
