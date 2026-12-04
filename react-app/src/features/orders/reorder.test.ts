import type { Pedido, Produto } from '../../shared/api/schemas'
import { seedPedidos, seedProdutos } from '../../mocks/seed'
import { describeReorder, planReorder, reorderTone } from './reorder'

const produto = (id: number, changes: Partial<Produto> = {}): Produto => ({
  ...seedProdutos.find((p) => p.id === id)!,
  ...changes,
})

const pedido: Pedido = {
  ...seedPedidos[0],
  itens: [
    { ...seedPedidos[0].itens[0], produtoId: 4, nomeProduto: 'Risoto antigo', quantidade: 2 },
    { ...seedPedidos[0].itens[0], produtoId: 8, nomeProduto: 'Picanha', quantidade: 1 },
    { ...seedPedidos[0].itens[0], produtoId: 6, nomeProduto: 'Moqueca', quantidade: 5 },
  ],
}

describe('planReorder', () => {
  it('usa os produtos atuais, pula indisponíveis e limita ao estoque', () => {
    const produtos = [produto(4), produto(8), produto(6, { estoque: 3 })]
    const plan = planReorder(pedido, produtos, { items: [] })

    expect(plan.adicionar.map(({ produto, quantidade }) => [produto.id, quantidade])).toEqual([
      [4, 2],
      [6, 3],
    ])
    // Nome atual do cardapio, nao o gravado no pedido
    expect(plan.adicionar[0].produto.nome).toBe('Risoto de cogumelos')
    expect(plan.indisponiveis).toEqual(['Picanha na brasa'])
    expect(plan.limitados).toEqual(['Moqueca de banana-da-terra'])
    expect(reorderTone(plan)).toBe('aviso')
  })

  it('desconta o que já está no carrinho e trata produto removido do cardápio', () => {
    const cart = { items: [{ ...produto(6), produtoId: 6, estoque: 3, quantidade: 3 }] }
    const plan = planReorder(pedido, [produto(6, { estoque: 3 })], cart)

    expect(plan.adicionar).toEqual([])
    expect(plan.indisponiveis).toEqual(['Risoto antigo', 'Picanha'])
    expect(describeReorder(plan)).toBe(
      'Não foi possível adicionar ao carrinho. Indisponível agora: Risoto antigo e Picanha. ' +
        'Quantidade limitada ao estoque: Moqueca de banana-da-terra.',
    )
    expect(reorderTone(plan)).toBe('erro')
  })

  it('só é sucesso quando todos os itens entram', () => {
    const plan = planReorder({ ...pedido, itens: [pedido.itens[0]] }, [produto(4)], { items: [] })
    expect(reorderTone(plan)).toBe('ok')
  })
})
