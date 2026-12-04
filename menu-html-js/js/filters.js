import { normalize } from './format.js'

export function filterProdutos(produtos, { busca, categoria, somenteIds }) {
  const termo = normalize(busca)
  return produtos.filter((produto) => {
    if (somenteIds && !somenteIds.has(produto.id)) return false
    if (categoria && produto.categoria !== categoria) return false
    if (!termo) return true
    return normalize(`${produto.nome} ${produto.descricao}`).includes(termo)
  })
}

export function listCategorias(produtos) {
  return [...new Set(produtos.map((produto) => produto.categoria))]
}
