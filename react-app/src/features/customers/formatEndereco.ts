import type { Endereco } from '../../shared/api/schemas'

export function formatEndereco(endereco: Endereco): string {
  const { logradouro, numero, complemento, bairro, cidade, uf } = endereco
  const rua = complemento ? `${logradouro}, ${numero} – ${complemento}` : `${logradouro}, ${numero}`
  return `${rua} · ${bairro}, ${cidade}/${uf}`
}
