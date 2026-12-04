import type { Pedido, Produto } from '../../shared/api/schemas'

// Soma as unidades vendidas por produto (pedidos cancelados nao contam) e devolve
// os mais pedidos que ainda podem ser comprados agora.
export function rankMaisPedidos(pedidos: Pedido[], produtos: Produto[], limite = 4): Produto[] {
  const vendidos = new Map<number, number>()
  for (const pedido of pedidos) {
    if (pedido.status === 'CANCELADO') continue
    for (const item of pedido.itens) {
      vendidos.set(item.produtoId, (vendidos.get(item.produtoId) ?? 0) + item.quantidade)
    }
  }

  return produtos
    .filter((produto) => vendidos.has(produto.id) && produto.disponivel && produto.estoque > 0)
    .sort(
      (a, b) => vendidos.get(b.id)! - vendidos.get(a.id)! || a.nome.localeCompare(b.nome, 'pt-BR'),
    )
    .slice(0, limite)
}
