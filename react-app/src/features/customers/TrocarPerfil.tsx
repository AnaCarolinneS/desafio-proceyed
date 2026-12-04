import { ArrowLeftRight } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '../../shared/ui/Button'
import { Sheet } from '../../shared/ui/Sheet'
import { CustomerPicker } from './CustomerPicker'
import { saveSelectedClienteId } from './selectedCliente'
import styles from './TrocarPerfil.module.css'

type TrocarPerfilProps = {
  clienteId: number | null
  onChange: (id: number) => void
  label?: string
  /** link: discreto, ao lado do nome; primary: chamada principal de um estado vazio */
  variant?: 'link' | 'primary'
}

// Botao explicito em vez de um <select>: deixa claro que o perfil pode ser trocado
// e reaproveita a mesma lista (com cadastro) usada na finalizacao.
export function TrocarPerfil({
  clienteId,
  onChange,
  label = 'Trocar perfil',
  variant = 'link',
}: TrocarPerfilProps) {
  const [open, setOpen] = useState(false)
  const titleId = useId()

  return (
    <>
      {variant === 'link' ? (
        <button
          type="button"
          className={styles.link}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          {label}
        </button>
      ) : (
        <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <ArrowLeftRight size={18} aria-hidden="true" />
          {label}
        </Button>
      )}
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        labelledBy={titleId}
        closeLabel="Fechar troca de perfil"
      >
        <h2 id={titleId} className={styles.title}>
          Quem está pedindo?
        </h2>
        <CustomerPicker
          selectedId={clienteId}
          legend="Escolha o perfil"
          onSelect={(id) => {
            saveSelectedClienteId(id)
            onChange(id)
            setOpen(false)
          }}
        />
      </Sheet>
    </>
  )
}
