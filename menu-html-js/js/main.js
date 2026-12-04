import { createCart } from './cart.js'
import { loadCardapio } from './data.js'
import { filterProdutos, listCategorias } from './filters.js'
import { plural } from './format.js'
import {
  addButtonState,
  renderCart,
  renderCartSummary,
  renderChips,
  renderProdutos,
  renderState,
} from './render.js'

const $ = (selector) => document.querySelector(selector)

const ui = {
  form: $('[data-search-form]'),
  busca: $('#busca'),
  chips: $('[data-chips]'),
  count: $('[data-count]'),
  catalog: $('[data-catalog]'),
  cart: $('[data-cart]'),
  announcer: $('[data-announcer]'),
  summary: {
    headerCount: $('[data-cart-count]'),
    bar: $('[data-cart-bar]'),
    barCount: $('[data-cart-bar-count]'),
    barTotal: $('[data-cart-bar-total]'),
  },
}

const state = { produtos: [], busca: '', categoria: '' }
let cart = null

function announce(message) {
  // Limpa antes para o leitor de tela repetir mensagens iguais em sequencia
  ui.announcer.textContent = ''
  requestAnimationFrame(() => (ui.announcer.textContent = message))
}

function renderCatalog() {
  const visiveis = filterProdutos(state.produtos, state)
  ui.count.textContent = plural(visiveis.length, 'produto', 'produtos')

  if (visiveis.length === 0) {
    renderState(ui.catalog, {
      titulo: 'Nenhum produto encontrado',
      texto: state.busca
        ? `Não achamos nada para "${state.busca}" com os filtros atuais.`
        : 'Não há produtos nesta categoria.',
      acao: { label: 'Limpar filtros', action: 'clear-filters' },
    })
    return
  }
  renderProdutos(ui.catalog, visiveis, cart.quantidade)
}

// Atualiza so o botao do card afetado, sem redesenhar a lista (mantem foco e rolagem).
function syncAddButton(produto) {
  const button = ui.catalog.querySelector(`[data-add="${produto.id}"]`)
  if (!button) return
  const estado = addButtonState(produto, cart.quantidade(produto.id))
  button.setAttribute('aria-label', estado.ariaLabel)
  button.setAttribute('aria-disabled', String(estado.disabled))
  button.querySelector('span').textContent = estado.label
}

function onCartChange() {
  renderCart(ui.cart, cart)
  renderCartSummary(ui.summary, cart)
}

function debounce(fn, ms) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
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
    const chip = event.target.closest('[data-categoria]')
    if (!chip) return
    state.categoria = chip.dataset.categoria
    for (const button of ui.chips.children) {
      button.setAttribute('aria-pressed', String(button === chip))
    }
    renderCatalog()
  })

  // Delegacao: um listener para todos os cards, inclusive os recriados ao filtrar.
  ui.catalog.addEventListener('click', (event) => {
    const add = event.target.closest('[data-add]')
    if (add) {
      if (add.getAttribute('aria-disabled') === 'true') return
      const produto = state.produtos.find((p) => p.id === Number(add.dataset.add))
      if (produto && cart.add(produto.id)) {
        syncAddButton(produto)
        announce(
          `${produto.nome} adicionado. ${plural(cart.quantidade(produto.id), 'unidade', 'unidades')} no pedido.`,
        )
      }
      return
    }
    const action = event.target.closest('[data-action]')
    if (action?.dataset.action === 'clear-filters') clearFilters()
    if (action?.dataset.action === 'retry') start()
  })

  ui.cart.addEventListener('click', (event) => {
    const step = event.target.closest('[data-step]')
    if (step) {
      if (step.getAttribute('aria-disabled') === 'true') return
      const id = Number(step.dataset.id)
      const produto = state.produtos.find((p) => p.id === id)
      const removeu = cart.quantidade(id) + Number(step.dataset.step) === 0
      cart.set(id, cart.quantidade(id) + Number(step.dataset.step))
      syncAddButton(produto)
      if (removeu) {
        announce(`${produto.nome} removido do pedido.`)
        $('#pedido').focus()
      } else {
        // O carrinho foi redesenhado: devolve o foco ao mesmo botao
        ui.cart.querySelector(`[data-id="${id}"][data-step="${step.dataset.step}"]`)?.focus()
      }
      return
    }
    if (event.target.closest('[data-action="clear-cart"]')) {
      cart.clear()
      state.produtos.forEach(syncAddButton)
      announce('Pedido limpo.')
      $('#pedido').focus()
    }
  })
}

function clearFilters() {
  state.busca = ''
  state.categoria = ''
  ui.busca.value = ''
  renderChips(ui.chips, listCategorias(state.produtos), '')
  renderCatalog()
  ui.busca.focus()
}

async function start() {
  ui.catalog.setAttribute('aria-busy', 'true')
  try {
    state.produtos = await loadCardapio()
  } catch (error) {
    ui.count.textContent = ''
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
    renderState(ui.catalog, {
      titulo: 'Cardápio indisponível',
      texto: 'Nenhum produto foi cadastrado ainda. Volte mais tarde.',
    })
    return
  }

  cart = createCart(state.produtos, onCartChange)
  renderChips(ui.chips, listCategorias(state.produtos), state.categoria)
  renderCatalog()
  onCartChange()
}

bindEvents()
start()
