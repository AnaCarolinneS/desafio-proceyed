import { z } from 'zod'
import { UFS, type Cliente, type ClienteInput } from '../../shared/api/schemas'

const obrigatorio = (campo: string) => z.string().trim().min(1, `Informe ${campo}.`)

// Mensagens pensadas para quem preenche, nao para o desenvolvedor. O contrato da API
// (clienteInputSchema) continua sendo a validacao final da resposta.
export const clienteFormSchema = z.object({
  nome: obrigatorio('seu nome').min(3, 'Digite o nome completo.'),
  telefone: obrigatorio('um telefone').regex(
    /^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/,
    'Use o formato (11) 91234-5678.',
  ),
  email: obrigatorio('um e-mail').pipe(z.email('E-mail inválido.')),
  cep: obrigatorio('o CEP').regex(/^\d{5}-?\d{3}$/, 'CEP deve ter 8 dígitos.'),
  logradouro: obrigatorio('a rua'),
  numero: obrigatorio('o número'),
  complemento: z.string().trim(),
  bairro: obrigatorio('o bairro'),
  cidade: obrigatorio('a cidade'),
  uf: obrigatorio('a UF')
    .regex(/^[A-Za-z]{2}$/, 'Use a sigla com 2 letras.')
    .refine((uf) => (UFS as readonly string[]).includes(uf.toUpperCase()), 'UF inexistente.'),
})
export type ClienteFormValues = z.infer<typeof clienteFormSchema>

export const emptyClienteForm: ClienteFormValues = {
  nome: '',
  telefone: '',
  email: '',
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
}

export function toClienteInput(values: ClienteFormValues): ClienteInput {
  const { nome, telefone, email, complemento, ...endereco } = values
  return {
    nome,
    telefone,
    email: email.toLowerCase(),
    endereco: {
      ...endereco,
      uf: endereco.uf.toUpperCase() as ClienteInput['endereco']['uf'],
      ...(complemento ? { complemento } : {}),
    },
  }
}

export function fromCliente({ nome, telefone, email, endereco }: Cliente): ClienteFormValues {
  return { nome, telefone, email, ...endereco, complemento: endereco.complemento ?? '' }
}
