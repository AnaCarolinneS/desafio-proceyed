import type { Pedido, Produto } from '../../shared/api/schemas'
import type { CartState } from '../cart/cartReducer'

export type ReorderPlan = {
  adicionar: { produto: Produto; quantidade: number }[]
  indisponiveis: string[]
  limitados: string[]
}

// Usa o cardapio atual, nao o pedido antigo: preco e estoque valem os de agora
// (o pedido guarda o preco da epoca so para o historico, RN-007).
export function planReorder(pedido: Pedido, produtos: Produto[], cart: CartState): ReorderPlan {
  const plan: ReorderPlan = { adicionar: [], indisponiveis: [], limitados: [] }

  for (const item of pedido.itens) {
    const produto = produtos.find((p) => p.id === item.produtoId)
    if (!produto || !produto.disponivel || produto.estoque === 0) {
      plan.indisponiveis.push(produto?.nome ?? item.nomeProduto)
      continue
    }

    const noCarrinho = cart.items.find((i) => i.produtoId === produto.id)?.quantidade ?? 0
    const quantidade = Math.min(item.quantidade, produto.estoque - noCarrinho)
    if (quantidade < item.quantidade) plan.limitados.push(produto.nome)
    if (quantidade > 0) plan.adicionar.push({ produto, quantidade })
  }

  return plan
}

const lista = (nomes: string[]) =>
  new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(nomes)

export function describeReorder(plan: ReorderPlan): string {
  const partes: string[] = []
  const unidades = plan.adicionar.reduce((sum, item) => sum + item.quantidade, 0)

  if (unidades > 0) {
    partes.push(
      unidades === 1
        ? '1 item adicionado ao carrinho.'
        : `${unidades} itens adicionados ao carrinho.`,
    )
  } else {
    partes.push('Não foi possível adicionar ao carrinho.')
  }
  if (plan.indisponiveis.length > 0) {
    partes.push(`Indisponível agora: ${lista(plan.indisponiveis)}.`)
  }
  if (plan.limitados.length > 0) {
    partes.push(`Quantidade limitada ao estoque: ${lista(plan.limitados)}.`)
  }
  return partes.join(' ')
}

export type ReorderTone = 'ok' | 'aviso' | 'erro'

// Verde so quando tudo entrou: se faltou algo, a faixa nao pode parecer sucesso.
export function reorderTone(plan: ReorderPlan): ReorderTone {
  if (plan.adicionar.length === 0) return 'erro'
  if (plan.indisponiveis.length > 0 || plan.limitados.length > 0) return 'aviso'
  return 'ok'
}
