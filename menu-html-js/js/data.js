const DATA_URL = 'data/cardapio.json'

const isText = (value) => typeof value === 'string' && value.trim() !== ''
const isCount = (value) => Number.isInteger(value) && value >= 0

// O JSON e tratado como dado externo: item com campo faltando ou de tipo errado
// e descartado em vez de quebrar a pagina inteira.
export function parseProduto(raw) {
  if (!raw || typeof raw !== 'object') return null
  const { id, nome, descricao, preco, categoria, imagem, disponivel, estoque } = raw
  const valido =
    Number.isInteger(id) &&
    id > 0 &&
    isText(nome) &&
    typeof descricao === 'string' &&
    typeof preco === 'number' &&
    Number.isFinite(preco) &&
    preco >= 0 &&
    isText(categoria) &&
    (imagem === null || isText(imagem)) &&
    typeof disponivel === 'boolean' &&
    isCount(estoque)
  return valido ? { id, nome, descricao, preco, categoria, imagem, disponivel, estoque } : null
}

export async function loadCardapio({ signal } = {}) {
  let response
  try {
    response = await fetch(DATA_URL, { signal })
  } catch {
    throw new Error('Não foi possível carregar o cardápio. Verifique sua conexão.')
  }
  if (!response.ok) throw new Error('O cardápio está indisponível no momento.')

  let json
  try {
    json = await response.json()
  } catch {
    throw new Error('O arquivo do cardápio está com um formato inválido.')
  }
  if (!Array.isArray(json?.produtos)) {
    throw new Error('O arquivo do cardápio está com um formato inválido.')
  }
  const produtos = json.produtos.map(parseProduto).filter(Boolean)
  return { produtos, maisPedidos: parseMaisPedidos(json.maisPedidos, produtos) }
}

const MAIS_PEDIDOS_LIMITE = 4

// Lista curada no JSON (aqui nao ha historico de pedidos para calcular o ranking).
// Ids invalidos, repetidos, inexistentes ou de produto indisponivel sao ignorados.
export function parseMaisPedidos(raw, produtos) {
  if (!Array.isArray(raw)) return []
  const porId = new Map(produtos.map((produto) => [produto.id, produto]))
  const ids = [...new Set(raw.filter((id) => Number.isInteger(id)))]
  return ids
    .map((id) => porId.get(id))
    .filter((produto) => produto && isAvailable(produto))
    .slice(0, MAIS_PEDIDOS_LIMITE)
}

export const isAvailable = (produto) => produto.disponivel && produto.estoque > 0
