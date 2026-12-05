import { clienteInputSchema } from '../../shared/api/schemas'
import { clienteFormSchema, emptyClienteForm } from './clienteForm'

const preenchido = {
  ...emptyClienteForm,
  nome: 'Ana Fictícia',
  telefone: '(11) 91234-5678',
  email: 'ana@exemplo.com',
  cep: '01000-000',
  logradouro: 'Rua Inventada',
  numero: '10',
  bairro: 'Centro',
  cidade: 'São Paulo',
}

describe('validação de UF', () => {
  it('aceita sigla de estado existente, em qualquer caixa', () => {
    expect(clienteFormSchema.safeParse({ ...preenchido, uf: 'sp' }).success).toBe(true)
  })

  it('recusa sigla que não é de nenhum estado, no formulário e no contrato', () => {
    const form = clienteFormSchema.safeParse({ ...preenchido, uf: 'ZZ' })
    expect(form.error?.issues[0].message).toBe('UF inexistente.')

    const api = clienteInputSchema.safeParse({
      nome: 'Ana',
      telefone: '(11) 91234-5678',
      email: 'ana@exemplo.com',
      endereco: {
        cep: '01000-000',
        logradouro: 'Rua',
        numero: '1',
        bairro: 'B',
        cidade: 'C',
        uf: 'ZZ',
      },
    })
    expect(api.success).toBe(false)
  })
})
