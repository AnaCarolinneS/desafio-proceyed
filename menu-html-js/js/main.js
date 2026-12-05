import { createCart } from './cart.js'
import { loadCardapio } from './data.js'
import { createFavoritos } from './favorites.js'
import { filterProdutos, listCategorias } from './filters.js'
import { el, icon } from './dom.js'
import { plural } from './format.js'
import {
  cardAction,
  renderCart,
  renderCartSummary,
  renderChips,
  renderMaisPedidos,
  renderProdutos,
  renderState,
} from './render.js'

const $ = (selector) => document.querySelector(selector)

const ui = {
  form: $('[data-search-form]'),
  busca: $('#busca'),
  chips: $('[data-chips]'),
  chipArrows: document.querySelectorAll('[data-chips-scroll]'),
  headerFavoritos: $('[data-header-favoritos]'),
  count: $('[data-count]'),
  catalog: $('[data-catalog]'),
  top: $('[data-mais-pedidos]'),
  topList: $('[data-mais-pedidos-list]'),
  carousel: $('[data-carousel]'),
  drawer: $('#pedido'),
  cart: $('[data-cart]'),
  announcer: $('[data-announcer]'),
  undo: $('[data-undo]'),
  summary: {
    headerButton: $('[data-header-cart]'),
    headerCount: $('[data-cart-count]'),
    bar: $('[data-cart-bar]'),
    barCount: $('[data-cart-bar-count]'),
    barTotal: $('[data-cart-bar-total]'),
  },
}

const desktop = window.matchMedia('(min-width: 1024px)')
const state = { produtos: [], maisPedidos: [], busca: '', categoria: '', favoritos: false }
const favoritos = createFavoritos()
let cart = null
// Tempo para desfazer: suficiente para perceber o engano sem deixar a faixa para sempre
const UNDO_MS = 5000
let desfazer = null

function announce(message) {
  // Limpa antes para o leitor de tela repetir mensagens iguais em sequencia
  ui.announcer.textContent = ''
  requestAnimationFrame(() => (ui.announcer.textContent = message))
}

function showUndo(mensagem, snapshot) {
  clearTimeout(desfazer?.timer)
  desfazer = { snapshot, timer: setTimeout(hideUndo, UNDO_MS) }
  ui.undo.className = 'undo'
  ui.undo.replaceChildren(
    el('span', { text: mensagem }),
    el('button', { className: 'undo-button', attrs: { type: 'button' }, dataset: { undoAction: '' } }, [
      icon('undo'),
      el('span', { text: 'Desfazer' }),
    ]),
  )
}

function hideUndo() {
  clearTimeout(desfazer?.timer)
  desfazer = null
  ui.undo.className = ''
  ui.undo.replaceChildren()
}

function renderCatalog() {
  // Sem cardapio carregado (erro ou carregando), busca e filtros nao podem apagar a
  // mensagem de erro e o "Tentar novamente"
  if (!cart) return
  const filtros = { ...state, somenteIds: state.favoritos ? favoritos.ids : null }
  const visiveis = filterProdutos(state.produtos, filtros)
  ui.count.textContent = plural(visiveis.length, 'produto', 'produtos')

  // A faixa so aparece no cardapio "cru": com filtro ativo ela so atrapalharia
  const semFiltros = !state.busca && !state.categoria && !state.favoritos
  ui.top.hidden = !semFiltros || state.maisPedidos.length === 0
  if (!ui.top.hidden) {
    renderMaisPedidos(ui.topList, state.maisPedidos)
    requestAnimationFrame(syncCarousel)
  }

  if (visiveis.length === 0) {
    const semFavoritos = state.favoritos && favoritos.ids.size === 0 && !state.busca
    renderState(
      ui.catalog,
      semFavoritos
        ? {
            titulo: 'Nenhum favorito ainda',
            texto: 'Toque no coração de um prato para guardá-lo aqui.',
            acao: { label: 'Ver cardápio completo', action: 'clear-filters' },
          }
        : {
            titulo: 'Nenhum produto encontrado',
            texto: state.busca
              ? `Não achamos nada para "${state.busca}" com os filtros atuais.`
              : 'Não há produtos nesta seleção.',
            acao: { label: 'Limpar filtros', action: 'clear-filters' },
          },
    )
    return
  }
  renderProdutos(ui.catalog, visiveis, cart.quantidade, favoritos.has)
}

// Troca so o controle do card afetado, sem redesenhar a lista: mantem a rolagem.
// foco: qual botao recebe o foco depois da troca, para o teclado nao cair no <body>.
function syncCardAction(produto, foco = null) {
  const atual = ui.catalog.querySelector(`[data-card="${produto.id}"] .card-action`)
  if (!atual) return
  const novo = cardAction(produto, cart.quantidade(produto.id))
  atual.replaceWith(novo)
  if (!foco) return
  const alvo = novo.matches('[data-add]') ? novo : novo.querySelector(`[data-step="${foco}"]`)
  alvo?.focus()
}

// No celular a faixa rola na horizontal: as setas e o degrade mostram que ha mais
// conteudo ao lado e somem quando chega na ponta.
function syncCarousel() {
  const list = ui.topList.firstElementChild
  if (!list) return
  const inicio = list.scrollLeft <= 1
  const fim = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1
  ui.carousel.querySelector('.is-prev').hidden = inicio
  ui.carousel.querySelector('.is-next').hidden = fim
  ui.carousel.classList.toggle('has-more', !fim)
}

// Mesma ideia da faixa, para as categorias: no desktop costuma caber tudo e as setas somem.
function syncChipArrows() {
  const { scrollLeft, clientWidth, scrollWidth } = ui.chips
  const [prev, next] = ui.chipArrows
  prev.hidden = scrollLeft <= 1
  next.hidden = scrollLeft + clientWidth >= scrollWidth - 1
}

// Marca o filtro ativo nos chips e no coracao do header, e centraliza o chip
// ativo para ele nao ficar escondido atras das setas.
function syncFiltro() {
  let ativo = null
  for (const chip of ui.chips.children) {
    const pressed = state.favoritos
      ? 'favoritos' in chip.dataset
      : !('favoritos' in chip.dataset) && chip.dataset.categoria === state.categoria
    chip.setAttribute('aria-pressed', String(pressed))
    if (pressed) ativo = chip
  }
  ui.headerFavoritos.setAttribute('aria-pressed', String(state.favoritos))
  if (ativo) {
    const left = ativo.offsetLeft - (ui.chips.clientWidth - ativo.offsetWidth) / 2
    ui.chips.scrollTo({ left, behavior: 'smooth' })
  }
}

// Coracao preenchido quando ha favoritos guardados
function syncHeaderFavoritos() {
  const total = favoritos.ids.size
  ui.headerFavoritos.classList.toggle('tem-favoritos', total > 0)
  ui.headerFavoritos.setAttribute('aria-label', total === 0 ? 'Favoritos' : `Favoritos, ${total}`)
}

function onCartChange() {
  renderCart(ui.cart, cart)
  renderCartSummary(ui.summary, cart)
}

function openDrawer() {
  if (!ui.drawer.open) ui.drawer.showModal()
}

function debounce(fn, ms) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}

function onAddClick(event) {
  const add = event.target.closest('[data-add]')
  if (!add) return false
  const produto = state.produtos.find((p) => p.id === Number(add.dataset.add))
  if (produto && cart.add(produto.id)) {
    syncCardAction(produto, '1')
    announce(
      `${produto.nome} adicionado. ${plural(cart.quantidade(produto.id), 'unidade', 'unidades')} no pedido.`,
    )
    // No desktop o pedido abre ao lado para conferir; no celular a barra do rodape ja mostra o total
    if (desktop.matches) openDrawer()
  }
  return true
}

function bindEvents() {
  ui.form.addEventListener('submit', (event) => event.preventDefault())
  ui.busca.addEventListener(
    'input',
    debounce(() => {
      state.busca = ui.busca.value
      renderCatalog()
    }, 150),
  )

  ui.chips.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-categoria], [data-favoritos]')
    if (!chip) return
    state.favoritos = 'favoritos' in chip.dataset
    state.categoria = state.favoritos ? '' : chip.dataset.categoria
    syncFiltro()
    renderCatalog()
  })
  ui.chips.addEventListener('scroll', syncChipArrows)
  for (const seta of ui.chipArrows) {
    seta.addEventListener('click', () =>
      ui.chips.scrollBy({
        left: Number(seta.dataset.chipsScroll) * ui.chips.clientWidth * 0.8,
        behavior: 'smooth',
      }),
    )
  }

  // Atalho do header: liga e desliga o filtro de favoritos
  ui.headerFavoritos.addEventListener('click', () => {
    if (!cart) return
    state.favoritos = !state.favoritos
    state.categoria = ''
    syncFiltro()
    renderCatalog()
  })

  ui.top.addEventListener('click', (event) => {
    const ver = event.target.closest('[data-ver]')
    if (ver) {
      verProduto(Number(ver.dataset.ver))
      return
    }
    const seta = event.target.closest('[data-scroll]')
    const list = ui.topList.firstElementChild
    if (seta && list) {
      list.scrollBy({
        left: Number(seta.dataset.scroll) * list.clientWidth * 0.8,
        behavior: 'smooth',
      })
    }
  })
  // scroll nao borbulha: a captura pega a rolagem da lista, que e recriada a cada render
  ui.catalog.addEventListener('animationend', (event) => {
    event.target.closest('.favorite')?.classList.remove('is-liked')
    if (event.target.matches('.card')) event.target.classList.remove('is-destaque')
  })
  ui.top.addEventListener('scroll', syncCarousel, true)
  window.addEventListener('resize', syncCarousel)
  window.addEventListener('resize', syncChipArrows)

  // Delegacao: um listener para todos os cards, inclusive os recriados ao filtrar.
  ui.catalog.addEventListener('click', (event) => {
    if (onAddClick(event)) return

    const step = event.target.closest('[data-step]')
    if (step) {
      if (step.getAttribute('aria-disabled') === 'true') return
      const produto = state.produtos.find((p) => p.id === Number(step.dataset.id))
      const quantidade = cart.quantidade(produto.id) + Number(step.dataset.step)
      cart.set(produto.id, quantidade)
      syncCardAction(produto, step.dataset.step)
      announce(
        quantidade === 0
          ? `${produto.nome} saiu do pedido.`
          : `${plural(quantidade, 'unidade', 'unidades')} de ${produto.nome} no pedido.`,
      )
      return
    }

    const favorito = event.target.closest('[data-favorito]')
    if (favorito) {
      const produto = state.produtos.find((p) => p.id === Number(favorito.dataset.favorito))
      const ativo = favoritos.toggle(produto.id)
      favorito.setAttribute('aria-pressed', String(ativo))
      // So anima no clique de quem favoritou, nao nos que ja vem favoritos ao carregar
      favorito.classList.toggle('is-liked', ativo)
      syncHeaderFavoritos()
      announce(ativo ? `${produto.nome} nos favoritos.` : `${produto.nome} saiu dos favoritos.`)
      // Desfavoritar com o filtro ligado tira o card da lista
      if (state.favoritos && !ativo) renderCatalog()
      return
    }

    const action = event.target.closest('[data-action]')
    if (action?.dataset.action === 'clear-filters') clearFilters()
    if (action?.dataset.action === 'retry') start()
  })

  for (const button of document.querySelectorAll('[data-open-cart]')) {
    button.addEventListener('click', openDrawer)
  }
  ui.drawer.addEventListener('click', (event) => {
    // Clique no backdrop chega com o proprio <dialog> como alvo
    if (event.target === ui.drawer || event.target.closest('[data-close-cart]')) ui.drawer.close()
  })

  ui.cart.addEventListener('click', (event) => {
    const step = event.target.closest('[data-step]')
    if (step) {
      if (step.getAttribute('aria-disabled') === 'true') return
      const id = Number(step.dataset.id)
      const produto = state.produtos.find((p) => p.id === id)
      const removeu = cart.quantidade(id) + Number(step.dataset.step) === 0
      const antes = cart.snapshot()
      cart.set(id, cart.quantidade(id) + Number(step.dataset.step))
      syncCardAction(produto)
      if (removeu) {
        showUndo(`${produto.nome} saiu do pedido.`, antes)
        $('#pedido-titulo').focus()
      } else {
        // O carrinho foi redesenhado: devolve o foco ao mesmo botao
        ui.cart.querySelector(`[data-id="${id}"][data-step="${step.dataset.step}"]`)?.focus()
      }
      return
    }
    if (event.target.closest('[data-action="clear-cart"]')) {
      const antes = cart.snapshot()
      cart.clear()
      state.produtos.forEach((produto) => syncCardAction(produto))
      showUndo('Pedido limpo.', antes)
      $('#pedido-titulo').focus()
    }
  })

  ui.undo.addEventListener('click', (event) => {
    if (!event.target.closest('[data-undo-action]') || !desfazer) return
    cart.restore(desfazer.snapshot)
    state.produtos.forEach((produto) => syncCardAction(produto))
    hideUndo()
    $('#pedido-titulo').focus()
  })
}

const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)')

// A faixa so aparece sem filtros, entao o card do prato sempre esta na lista.
function verProduto(id) {
  const card = ui.catalog.querySelector(`[data-card="${id}"]`)
  if (!card) return
  card.scrollIntoView({ block: 'center', behavior: reduzirMovimento.matches ? 'auto' : 'smooth' })
  // Foco no Adicionar: quem chegou pelo teclado ja pode pedir com Enter
  const alvo = card.querySelector('[data-add]') ?? card.querySelector('[data-favorito]')
  alvo?.focus({ preventScroll: true })
  card.classList.remove('is-destaque')
  void card.offsetWidth
  card.classList.add('is-destaque')
}

function clearFilters() {
  state.busca = ''
  state.categoria = ''
  state.favoritos = false
  ui.busca.value = ''
  syncFiltro()
  renderCatalog()
  ui.busca.focus()
}

async function start() {
  ui.catalog.setAttribute('aria-busy', 'true')
  try {
    Object.assign(state, await loadCardapio())
  } catch (error) {
    ui.count.textContent = ''
    ui.top.hidden = true
    renderState(ui.catalog, {
      tipo: 'error',
      titulo: 'Não foi possível carregar o cardápio',
      texto: error.message,
      acao: { label: 'Tentar novamente', action: 'retry' },
    })
    return
  } finally {
    ui.catalog.setAttribute('aria-busy', 'false')
  }

  if (state.produtos.length === 0) {
    ui.top.hidden = true
    renderState(ui.catalog, {
      titulo: 'Cardápio indisponível',
      texto: 'Nenhum produto foi cadastrado ainda. Volte mais tarde.',
    })
    return
  }

  cart = createCart(state.produtos, onCartChange)
  renderChips(ui.chips, listCategorias(state.produtos), state)
  requestAnimationFrame(syncChipArrows)
  renderCatalog()
  onCartChange()
}

bindEvents()
syncHeaderFavoritos()
start()
