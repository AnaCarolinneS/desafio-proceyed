import { normalize } from './format.js'

export function filterProdutos(produtos, { busca, categoria }) {
  const termo = normalize(busca)
  return produtos.filter((produto) => {
    if (categoria && produto.categoria !== categoria) return false
    if (!termo) return true
    return normalize(`${produto.nome} ${produto.descricao}`).includes(termo)
  })
}

export function listCategorias(produtos) {
  return [...new Set(produtos.map((produto) => produto.categoria))]
}
