import { isAvailable } from './data.js'
import { el, icon } from './dom.js'
import { formatCurrency, plural } from './format.js'

const LOW_STOCK = 5

export function renderChips(container, categorias, selecionada) {
  const opcoes = [{ value: '', label: 'Todas' }, ...categorias.map((c) => ({ value: c, label: c }))]
  container.replaceChildren(
    ...opcoes.map(({ value, label }) =>
      el('button', {
        className: 'chip',
        text: label,
        attrs: { type: 'button', 'aria-pressed': value === selecionada },
        dataset: { categoria: value },
      }),
    ),
  )
}

function productImage(produto) {
  if (!produto.imagem) {
    return el('div', { className: 'card-media', attrs: { 'aria-hidden': 'true' } }, [icon('dish')])
  }
  const img = el('img', {
    className: 'card-media',
    attrs: {
      src: produto.imagem,
      alt: produto.nome,
      width: 320,
      height: 240,
      loading: 'lazy',
      decoding: 'async',
    },
  })
  // Imagem quebrada vira o mesmo placeholder, sem icone de erro do navegador
  img.addEventListener('error', () => img.replaceWith(productImage({ ...produto, imagem: null })), {
    once: true,
  })
  return img
}

export function addButtonState(produto, noPedido) {
  const noLimite = noPedido >= produto.estoque
  return {
    label: noLimite ? 'Limite do estoque' : 'Adicionar',
    ariaLabel: noLimite
      ? `${produto.nome}: todo o estoque já está no pedido`
      : `Adicionar ${produto.nome} ao pedido`,
    disabled: noLimite,
  }
}

function productCard(produto, noPedido) {
  const disponivel = isAvailable(produto)
  const footer = el('div', { className: 'card-footer' }, [
    el('span', { className: 'price', text: formatCurrency(produto.preco) }),
  ])

  if (!disponivel) {
    footer.append(
      el('span', { className: 'badge' }, [icon('ban'), el('span', { text: 'Indisponível' })]),
    )
  } else {
    if (produto.estoque <= LOW_STOCK) {
      footer.append(
        el('span', { className: 'badge is-warning', text: `Restam ${produto.estoque}` }),
      )
    }
    const estado = addButtonState(produto, noPedido)
    footer.append(
      el(
        'button',
        {
          className: 'button',
          attrs: {
            type: 'button',
            'aria-label': estado.ariaLabel,
            'aria-disabled': estado.disabled,
          },
          dataset: { add: produto.id },
        },
        [icon('plus'), el('span', { text: estado.label })],
      ),
    )
  }

  return el('li', {}, [
    el('article', { className: disponivel ? 'card' : 'card is-unavailable' }, [
      el('div', { className: 'card-body' }, [
        el('span', { className: 'card-category', text: produto.categoria }),
        el('h2', { className: 'card-name', text: produto.nome }),
        el('p', { className: 'card-description', text: produto.descricao }),
        footer,
      ]),
      productImage(produto),
    ]),
  ])
}

export function renderProdutos(container, produtos, quantidadeNoPedido) {
  // Fragmento unico: um so reflow por renderizacao, mesmo com o cardapio inteiro.
  const lista = el('ul', { className: 'grid' })
  const fragment = document.createDocumentFragment()
  for (const produto of produtos)
    fragment.append(productCard(produto, quantidadeNoPedido(produto.id)))
  lista.append(fragment)
  container.replaceChildren(lista)
}

export function renderState(container, { tipo = 'empty', titulo, texto, acao }) {
  const botao =
    acao &&
    el('button', {
      className: 'button is-secondary',
      text: acao.label,
      attrs: { type: 'button' },
      dataset: { action: acao.action },
    })
  container.replaceChildren(
    el(
      'div',
      {
        className: tipo === 'error' ? 'state is-error' : 'state',
        attrs: { role: tipo === 'error' ? 'alert' : null },
      },
      [
        icon(tipo === 'error' ? 'alert' : 'search'),
        el('p', { className: 'state-title', text: titulo }),
        texto && el('p', { className: 'state-text', text: texto }),
        botao,
      ],
    ),
  )
}

function stepper(produto, quantidade) {
  const noLimite = quantidade >= produto.estoque
  return el(
    'div',
    {
      className: 'stepper',
      attrs: { role: 'group', 'aria-label': `Quantidade de ${produto.nome}` },
    },
    [
      el(
        'button',
        {
          attrs: {
            type: 'button',
            'aria-label': quantidade === 1 ? `Remover ${produto.nome}` : `Diminuir ${produto.nome}`,
          },
          dataset: { step: -1, id: produto.id },
        },
        [icon(quantidade === 1 ? 'trash' : 'minus')],
      ),
      el('span', { className: 'stepper-value', text: String(quantidade) }),
      el(
        'button',
        {
          attrs: {
            type: 'button',
            'aria-label': `Aumentar ${produto.nome}`,
            'aria-disabled': noLimite,
            title: noLimite ? 'Quantidade máxima em estoque' : null,
          },
          dataset: { step: 1, id: produto.id },
        },
        [icon('plus')],
      ),
    ],
  )
}

export function renderCart(container, cart) {
  const linhas = cart.lines()
  if (linhas.length === 0) {
    container.replaceChildren(
      el('p', {
        className: 'order-empty',
        text: 'Seu pedido está vazio. Adicione pratos do cardápio.',
      }),
    )
    return
  }

  const lista = el(
    'ul',
    { className: 'order-list' },
    linhas.map(({ produto, quantidade, subtotal }) =>
      el('li', { className: 'order-item' }, [
        el('span', { className: 'order-name', text: produto.nome }, [
          el('span', { className: 'order-unit', text: `${formatCurrency(produto.preco)} cada` }),
        ]),
        el('span', { className: 'order-subtotal', text: formatCurrency(subtotal) }),
        stepper(produto, quantidade),
      ]),
    ),
  )

  container.replaceChildren(
    lista,
    el('p', { className: 'order-total' }, [
      el('span', { text: 'Total' }),
      el('span', { text: formatCurrency(cart.total()) }),
    ]),
    el('button', {
      className: 'button is-secondary',
      text: 'Limpar pedido',
      attrs: { type: 'button' },
      dataset: { action: 'clear-cart' },
    }),
  )
}

export function renderCartSummary({ headerCount, bar, barCount, barTotal }, cart) {
  const count = cart.count()
  headerCount.textContent = String(count)
  bar.hidden = count === 0
  barCount.textContent = plural(count, 'item', 'itens')
  barTotal.textContent = formatCurrency(cart.total())
}
