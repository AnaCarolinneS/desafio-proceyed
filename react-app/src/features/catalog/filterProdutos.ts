import type { Produto } from '../../shared/api/schemas'

// Busca sem acento e sem caixa: "pudim" encontra "Pudim", "acai" encontra "Açaí".
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

export type CatalogFilters = {
  busca: string
  categoria: string | null
  // Quando presente, mostra so estes ids (lista de favoritos)
  somenteIds?: ReadonlySet<number>
}

export function filterProdutos(
  produtos: Produto[],
  { busca, categoria, somenteIds }: CatalogFilters,
) {
  const termo = normalize(busca)
  return produtos.filter(
    (produto) =>
      (!categoria || produto.categoria === categoria) &&
      (!somenteIds || somenteIds.has(produto.id)) &&
      (!termo || normalize(produto.nome).includes(termo)),
  )
}

export function listCategorias(produtos: Produto[]): string[] {
  return [...new Set(produtos.map((produto) => produto.categoria))]
}
