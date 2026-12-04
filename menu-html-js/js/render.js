import { isAvailable } from './data.js'
import { el, icon } from './dom.js'
import { formatCurrency, plural } from './format.js'

const LOW_STOCK = 5

// "Favoritos" fica no mesmo grupo das categorias: escolher um desmarca o outro.
export function renderChips(container, categorias, { categoria, favoritos }) {
  const opcoes = [{ value: '', label: 'Todas' }, ...categorias.map((c) => ({ value: c, label: c }))]
  const chips = opcoes.map(({ value, label }) =>
    el('button', {
      className: 'chip',
      text: label,
      attrs: { type: 'button', 'aria-pressed': !favoritos && value === categoria },
      dataset: { categoria: value },
    }),
  )
  chips.splice(
    1,
    0,
    el(
      'button',
      {
        className: 'chip',
        attrs: { type: 'button', 'aria-pressed': favoritos },
        dataset: { favoritos: '1' },
      },
      [icon('heart'), el('span', { text: 'Favoritos' })],
    ),
  )
  container.replaceChildren(...chips)
}

function favoriteButton(produto, ativo) {
  return el(
    'button',
    {
      className: 'favorite',
      attrs: { type: 'button', 'aria-pressed': ativo, 'aria-label': `Favoritar ${produto.nome}` },
      dataset: { favorito: produto.id },
    },
    [icon('heart')],
  )
}

// decorative: quando o nome ja aparece ao lado (ex.: no pedido), o alt fica vazio
// para o leitor de tela nao repetir o nome.
function productImage(produto, { className = 'card-media', decorative = false } = {}) {
  if (!produto.imagem) {
    return el('div', { className, attrs: { 'aria-hidden': 'true' } }, [icon('dish')])
  }
  const img = el('img', {
    className,
    attrs: {
      src: produto.imagem,
      alt: decorative ? '' : produto.nome,
      width: 320,
      height: 240,
      loading: 'lazy',
      decoding: 'async',
    },
  })
  // Imagem quebrada vira o mesmo placeholder, sem icone de erro do navegador
  img.addEventListener(
    'error',
    () => img.replaceWith(productImage({ ...produto, imagem: null }, { className, decorative })),
    { once: true },
  )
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

function productCard(produto, noPedido, favorito) {
  const disponivel = isAvailable(produto)
  const footer = el('div', { className: 'card-footer' }, [
    el('span', { className: 'price', text: formatCurrency(produto.preco) }),
  ])

  if (!disponivel) {
    footer.append(
      el('span', { className: 'badge card-status' }, [
        icon('ban'),
        el('span', { text: 'Indisponível' }),
      ]),
    )
  } else {
    if (produto.estoque <= LOW_STOCK) {
      footer.append(
        el('span', { className: 'badge is-warning card-stock', text: `Restam ${produto.estoque}` }),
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
      favoriteButton(produto, favorito),
      el('div', { className: 'card-body' }, [
        el('span', { className: 'card-category', text: produto.categoria }),
        el('h2', { className: 'card-name', text: produto.nome }),
        el('p', { className: 'card-description', text: produto.descricao }),
      ]),
      productImage(produto),
      footer,
    ]),
  ])
}

export function renderProdutos(container, produtos, quantidadeNoPedido, isFavorito) {
  // Fragmento unico: um so reflow por renderizacao, mesmo com o cardapio inteiro.
  const lista = el('ul', { className: 'grid' })
  const fragment = document.createDocumentFragment()
  for (const produto of produtos)
    fragment.append(productCard(produto, quantidadeNoPedido(produto.id), isFavorito(produto.id)))
  lista.append(fragment)
  container.replaceChildren(lista)
}

export function renderMaisPedidos(container, produtos, quantidadeNoPedido) {
  const lista = el(
    'ol',
    { className: 'top-list' },
    produtos.map((produto, index) => {
      const estado = addButtonState(produto, quantidadeNoPedido(produto.id))
      return el('li', { className: 'top-item' }, [
        productImage(produto, { className: 'top-thumb', decorative: true }),
        el('span', { className: 'top-info' }, [
          el('span', {
            className: 'top-rank',
            text: `${index + 1}º`,
            attrs: { 'aria-hidden': 'true' },
          }),
          el('span', { className: 'top-name', text: produto.nome }),
          el('span', { className: 'price', text: formatCurrency(produto.preco) }),
        ]),
        el(
          'button',
          {
            className: 'button top-add',
            attrs: {
              type: 'button',
              'aria-label': estado.ariaLabel,
              'aria-disabled': estado.disabled,
            },
            dataset: { add: produto.id },
          },
          [icon('plus'), el('span', { className: 'visually-hidden', text: estado.label })],
        ),
      ])
    }),
  )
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
        productImage(produto, { className: 'order-thumb', decorative: true }),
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

// Reinicia a animacao do contador: remover a classe e forcar um reflow faz o
// navegador tratar a proxima adicao como uma animacao nova.
function bump(node) {
  node.classList.remove('is-bumping')
  void node.offsetWidth
  node.classList.add('is-bumping')
}

export function renderCartSummary({ headerCount, bar, barCount, barTotal }, cart) {
  const count = cart.count()
  if (headerCount.textContent !== String(count) && count > 0) bump(headerCount)
  headerCount.textContent = String(count)
  bar.hidden = count === 0
  barCount.textContent = plural(count, 'item', 'itens')
  barTotal.textContent = formatCurrency(cart.total())
}
