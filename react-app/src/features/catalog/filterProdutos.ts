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
}

export function filterProdutos(produtos: Produto[], { busca, categoria }: CatalogFilters) {
  const termo = normalize(busca)
  return produtos.filter(
    (produto) =>
      (!categoria || produto.categoria === categoria) &&
      (!termo || normalize(produto.nome).includes(termo)),
  )
}

export function listCategorias(produtos: Produto[]): string[] {
  return [...new Set(produtos.map((produto) => produto.categoria))]
}
