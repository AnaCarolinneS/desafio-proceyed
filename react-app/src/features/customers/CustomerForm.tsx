import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ApiError } from '../../shared/api/httpClient'
import type { Cliente } from '../../shared/api/schemas'
import { Button } from '../../shared/ui/Button'
import { TextField } from '../../shared/ui/TextField'
import { createCliente, updateCliente } from './api'
import {
  clienteFormSchema,
  emptyClienteForm,
  fromCliente,
  toClienteInput,
  type ClienteFormValues,
} from './clienteForm'
import styles from './CustomerForm.module.css'

type CustomerFormProps = {
  /** Com cliente, o formulario edita (PUT); sem, cadastra (POST). */
  cliente?: Cliente
  onSaved: (cliente: Cliente) => void
  onCancel?: () => void
}

export function CustomerForm({ cliente, onSaved, onCancel }: CustomerFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteFormSchema),
    defaultValues: cliente ? fromCliente(cliente) : emptyClienteForm,
    mode: 'onTouched',
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const input = toClienteInput(values)
      onSaved(await (cliente ? updateCliente(cliente.id, input) : createCliente(input)))
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Não foi possível salvar.'
      if (error instanceof ApiError && error.status === 409) {
        setError('email', { message }, { shouldFocus: true })
      } else {
        setFormError(message)
      }
    }
  })

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate aria-busy={isSubmitting}>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Seus dados</legend>
        <TextField
          label="Nome completo"
          autoComplete="name"
          required
          error={errors.nome?.message}
          {...register('nome')}
        />
        <div className={styles.row}>
          <TextField
            label="Telefone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(11) 91234-5678"
            required
            error={errors.telefone?.message}
            {...register('telefone')}
          />
          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            required
            error={errors.email?.message}
            {...register('email')}
          />
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Endereço de entrega</legend>
        <div className={styles.row}>
          <TextField
            label="CEP"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            required
            error={errors.cep?.message}
            {...register('cep')}
          />
          <TextField
            label="Número"
            inputMode="numeric"
            required
            error={errors.numero?.message}
            {...register('numero')}
          />
        </div>
        <TextField
          label="Rua"
          autoComplete="address-line1"
          required
          error={errors.logradouro?.message}
          {...register('logradouro')}
        />
        <TextField
          label="Complemento"
          autoComplete="address-line2"
          hint="Apartamento, bloco, ponto de referência."
          error={errors.complemento?.message}
          {...register('complemento')}
        />
        <TextField label="Bairro" required error={errors.bairro?.message} {...register('bairro')} />
        <div className={styles.rowCity}>
          <TextField
            label="Cidade"
            autoComplete="address-level2"
            required
            error={errors.cidade?.message}
            {...register('cidade')}
          />
          <TextField
            label="UF"
            autoComplete="address-level1"
            maxLength={2}
            required
            error={errors.uf?.message}
            {...register('uf')}
          />
        </div>
      </fieldset>

      {formError && (
        <p role="alert" className={styles.formError}>
          {formError}
        </p>
      )}

      <div className={styles.actions}>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando…' : cliente ? 'Salvar alterações' : 'Salvar cadastro'}
        </Button>
      </div>
    </form>
  )
}
