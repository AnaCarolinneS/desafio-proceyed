import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../mocks/node'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { CART_STORAGE_KEY, CartProvider } from '../cart/CartProvider'
import type { CartItem } from '../cart/cartReducer'
import { OrderPage } from '../orders/OrderPage'
import { CheckoutPage } from './CheckoutPage'

const risoto: CartItem = {
  produtoId: 4,
  nome: 'Risoto de cogumelos',
  categoria: 'Pratos principais',
  // Preco desatualizado de proposito: quem decide o valor e o servidor.
  preco: 1,
  imagemUrl: null,
  estoque: 15,
  quantidade: 2,
}

function renderCheckout(items: CartItem[]) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ items }))
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>Cardápio</p> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/pedidos/:id', element: <OrderPage /> },
    ],
    { initialEntries: ['/checkout'] },
  )
  render(
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>,
  )
}

const normalize = (text: string) => text.replace(/\s/g, ' ')

describe('CheckoutPage', () => {
  it('mostra estado vazio quando não há itens', () => {
    renderCheckout([])
    expect(screen.getByRole('heading', { name: 'Seu carrinho está vazio' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver cardápio' })).toBeInTheDocument()
  })

  it('pede para escolher o cliente antes de confirmar', async () => {
    const user = userEvent.setup()
    renderCheckout([risoto])
    await screen.findByRole('radio', { name: /Maria Exemplo/ })

    await user.click(screen.getByRole('button', { name: /Confirmar pedido/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Escolha quem vai receber o pedido')
  })

  it('confirma o pedido, limpa o carrinho e mostra o comprovante com o preço da API', async () => {
    const user = userEvent.setup()
    renderCheckout([risoto])

    await user.click(await screen.findByRole('radio', { name: /Maria Exemplo/ }))
    await user.click(screen.getByRole('button', { name: /Confirmar pedido/ }))

    expect(await screen.findByText('Pedido confirmado!')).toBeInTheDocument()
    const linha = screen.getByRole('row', { name: /Risoto de cogumelos/ })
    // 2 x R$ 58,00 do servidor, ignorando o R$ 1,00 guardado no carrinho
    expect(linha).toHaveTextContent(normalize(formatCurrency(116)))
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
  })

  it('mantém o carrinho e explica o problema quando falta estoque (RN-002/RN-006)', async () => {
    const user = userEvent.setup()
    const moqueca: CartItem = {
      ...risoto,
      produtoId: 6,
      nome: 'Moqueca de banana-da-terra',
      estoque: 10,
      quantidade: 5,
    }
    renderCheckout([moqueca])

    await user.click(await screen.findByRole('radio', { name: /Maria Exemplo/ }))
    await user.click(screen.getByRole('button', { name: /Confirmar pedido/ }))

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Estoque insuficiente para "Moqueca de banana-da-terra"')
    expect(screen.getByRole('button', { name: /Confirmar pedido/ })).toBeEnabled()
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY)!).items).toHaveLength(1)
  })

  it('congela o carrinho e o cliente enquanto o pedido é enviado', async () => {
    const user = userEvent.setup()
    let responder!: () => void
    server.use(
      http.post('*/api/pedidos', async () => {
        await new Promise<void>((resolve) => (responder = resolve))
        return HttpResponse.json({ message: 'Falha simulada' }, { status: 500 })
      }),
    )
    renderCheckout([risoto])

    await user.click(await screen.findByRole('radio', { name: /Maria Exemplo/ }))
    await user.click(screen.getByRole('button', { name: /Confirmar pedido/ }))

    const aumentar = screen.getByRole('button', { name: 'Aumentar Risoto de cogumelos' })
    expect(aumentar).toHaveAttribute('aria-disabled', 'true')
    await user.click(aumentar)
    expect(
      screen.getByRole('group', { name: 'Quantidade de Risoto de cogumelos' }),
    ).toHaveTextContent('2')
    expect(screen.getByRole('radio', { name: /Maria Exemplo/ })).toBeDisabled()

    responder()
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Aumentar Risoto de cogumelos' })).toHaveAttribute(
      'aria-disabled',
      'false',
    )
  })

  it('valida o cadastro de cliente com mensagens claras', async () => {
    const user = userEvent.setup()
    renderCheckout([risoto])

    await user.click(await screen.findByRole('button', { name: 'Cadastrar novo cliente' }))
    await user.click(screen.getByRole('button', { name: 'Salvar cadastro' }))

    const nome = screen.getByRole('textbox', { name: 'Nome completo' })
    expect(nome).toHaveAccessibleDescription('Informe seu nome.')
    expect(nome).toHaveFocus()
    expect(screen.getByRole('textbox', { name: 'CEP' })).toHaveAccessibleDescription(
      'Informe o CEP.',
    )
  })

  it('cadastra um cliente novo e já o deixa selecionado', async () => {
    const user = userEvent.setup()
    renderCheckout([risoto])

    await user.click(await screen.findByRole('button', { name: 'Cadastrar novo cliente' }))
    await user.type(screen.getByRole('textbox', { name: 'Nome completo' }), 'Ana Fictícia')
    await user.type(screen.getByRole('textbox', { name: 'Telefone' }), '(11) 91234-5678')
    await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'ana@exemplo.com')
    await user.type(screen.getByRole('textbox', { name: 'CEP' }), '01000-000')
    await user.type(screen.getByRole('textbox', { name: 'Número' }), '10')
    await user.type(screen.getByRole('textbox', { name: 'Rua' }), 'Rua Inventada')
    await user.type(screen.getByRole('textbox', { name: 'Bairro' }), 'Centro')
    await user.type(screen.getByRole('textbox', { name: 'Cidade' }), 'São Paulo')
    await user.type(screen.getByRole('textbox', { name: 'UF' }), 'sp')
    await user.click(screen.getByRole('button', { name: 'Salvar cadastro' }))

    const novo = await screen.findByRole('radio', { name: /Ana Fictícia/ })
    expect(novo).toBeChecked()
    expect(normalize(novo.closest('label')!.textContent!)).toContain('São Paulo/SP')
  })
})
