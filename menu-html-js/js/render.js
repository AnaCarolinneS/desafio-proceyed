import { isAvailable } from './data.js'
import { el, icon } from './dom.js'
import { formatCurrency, plural } from './format.js'

const LOW_STOCK = 5

// "Favoritos" fica no mesmo grupo das categorias, no fim: escolher um desmarca o outro.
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
  chips.push(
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

// Como no React: "Adicionar" ate o prato entrar no pedido; depois o stepper ocupa o
// mesmo lugar, para mudar a quantidade sem abrir o pedido.
export function cardAction(produto, noPedido) {
  if (noPedido > 0) {
    const controle = stepper(produto, noPedido)
    controle.classList.add('card-action')
    return controle
  }
  return el(
    'button',
    {
      className: 'button card-action',
      attrs: { type: 'button', 'aria-label': `Adicionar ${produto.nome} ao pedido` },
      dataset: { add: produto.id },
    },
    [icon('plus'), el('span', { text: 'Adicionar' })],
  )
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
        el('span', { className: 'badge is-warning card-stock' }, [
          icon('hourglass'),
          el('span', { text: 'Últimas unidades' }),
        ]),
      )
    }
    footer.append(cardAction(produto, noPedido))
  }

  return el('li', {}, [
    el(
      'article',
      { className: disponivel ? 'card' : 'card is-unavailable', dataset: { card: produto.id } },
      [
        favoriteButton(produto, favorito),
        el('div', { className: 'card-body' }, [
          el('span', { className: 'card-category', text: produto.categoria }),
          el('h2', { className: 'card-name', text: produto.nome }),
          el('p', { className: 'card-description', text: produto.descricao }),
        ]),
        productImage(produto),
        footer,
      ],
    ),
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

// Sem a tela de detalhe do React, o card leva ate o prato na lista, onde fica o Adicionar.
export function renderMaisPedidos(container, produtos) {
  const lista = el(
    'ol',
    { className: 'top-list' },
    produtos.map((produto, index) =>
      el('li', {}, [
        el(
          'button',
          { className: 'top-item', attrs: { type: 'button' }, dataset: { ver: produto.id } },
          [
            productImage(produto, { className: 'top-thumb', decorative: true }),
            el('span', { className: 'top-info' }, [
              el('span', {
                className: 'top-rank',
                text: `${index + 1}º`,
                attrs: { 'aria-hidden': 'true' },
              }),
              el('span', { className: 'top-name', text: produto.nome }),
              el('span', { className: 'top-price', text: formatCurrency(produto.preco) }),
            ]),
          ],
        ),
      ]),
    ),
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
    el(
      'button',
      { className: 'order-clear', attrs: { type: 'button' }, dataset: { action: 'clear-cart' } },
      [icon('trash'), el('span', { text: 'Limpar pedido' })],
    ),
    el('p', { className: 'order-total' }, [
      el('span', { text: 'Total' }),
      el('span', { text: formatCurrency(cart.total()) }),
    ]),
  )
}

// Reinicia a animacao do contador: remover a classe e forcar um reflow faz o
// navegador tratar a proxima adicao como uma animacao nova.
function bump(node) {
  node.classList.remove('is-bumping')
  void node.offsetWidth
  node.classList.add('is-bumping')
}

export function renderCartSummary({ headerButton, headerCount, bar, barCount, barTotal }, cart) {
  const count = cart.count()
  if (headerCount.textContent !== String(count) && count > 0) bump(headerCount)
  headerCount.textContent = String(count)
  headerCount.hidden = count === 0
  headerButton.setAttribute(
    'aria-label',
    count === 0 ? 'Pedido vazio' : `Pedido, ${plural(count, 'item', 'itens')}`,
  )
  bar.hidden = count === 0
  barCount.textContent = plural(count, 'item', 'itens')
  barTotal.textContent = formatCurrency(cart.total())
}
