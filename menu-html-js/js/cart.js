import { toCents } from './format.js'
import { isAvailable } from './data.js'

const STORAGE_KEY = 'cozinha-da-vila:pedido'

function readStored() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function persist(items) {
  try {
    if (items.size === 0) localStorage.removeItem(STORAGE_KEY)
    else {
      const data = [...items].map(([id, quantidade]) => ({ id, quantidade }))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    }
  } catch {
    // Storage bloqueado (modo privado): o pedido funciona so em memoria
  }
}

// O carrinho guarda so id e quantidade; nome, preco e estoque vem sempre do cardapio
// carregado. Assim um preco alterado no JSON nunca fica desatualizado no pedido.
export function createCart(produtos, onChange) {
  const catalogo = new Map(produtos.map((produto) => [produto.id, produto]))
  const items = new Map()

  // Ao restaurar: descarta itens que sumiram ou ficaram indisponiveis e respeita o estoque.
  for (const entry of readStored()) {
    const produto = catalogo.get(entry?.id)
    const quantidade = Number.isInteger(entry?.quantidade) ? entry.quantidade : 0
    if (produto && isAvailable(produto) && quantidade > 0) {
      items.set(produto.id, Math.min(quantidade, produto.estoque))
    }
  }

  function commit() {
    persist(items)
    onChange()
  }

  const api = {
    quantidade: (id) => items.get(id) ?? 0,

    // Quantidade inteira entre 0 e o estoque; 0 remove o item.
    set(id, quantidade) {
      const produto = catalogo.get(id)
      if (!produto || !Number.isInteger(quantidade)) return false
      const next = isAvailable(produto) ? Math.min(Math.max(quantidade, 0), produto.estoque) : 0
      if (next === api.quantidade(id)) return false
      if (next === 0) items.delete(id)
      else items.set(id, next)
      commit()
      return true
    },

    // "add" so acrescenta; diminuir e com set
    add: (id, quantidade = 1) =>
      Number.isInteger(quantidade) && quantidade > 0
        ? api.set(id, api.quantidade(id) + quantidade)
        : false,

    clear() {
      if (items.size === 0) return
      items.clear()
      commit()
    },

    // Copia de [id, quantidade] na ordem atual, para o "Desfazer"
    snapshot: () => [...items],

    // Devolve itens removidos na posicao em que estavam. Item que voltou ao pedido
    // por outro caminho fica como esta; estoque e disponibilidade valem de novo.
    restore(snapshot) {
      const lista = [...items]
      snapshot.forEach(([id, quantidade], index) => {
        const produto = catalogo.get(id)
        if (items.has(id) || !produto || !isAvailable(produto)) return
        lista.splice(Math.min(index, lista.length), 0, [id, Math.min(quantidade, produto.estoque)])
      })
      if (lista.length === items.size) return false
      items.clear()
      for (const [id, quantidade] of lista) items.set(id, quantidade)
      commit()
      return true
    },

    lines() {
      return [...items].map(([id, quantidade]) => {
        const produto = catalogo.get(id)
        return { produto, quantidade, subtotal: (toCents(produto.preco) * quantidade) / 100 }
      })
    },

    total: () =>
      [...items].reduce((sum, [id, q]) => sum + toCents(catalogo.get(id).preco) * q, 0) / 100,

    count: () => [...items.values()].reduce((sum, q) => sum + q, 0),
  }

  persist(items)
  return api
}
