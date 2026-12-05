import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { server } from '../../mocks/node'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { CartProvider } from '../cart/CartProvider'
import { saveSelectedClienteId } from '../customers/selectedCliente'
import { OrderPage } from './OrderPage'
import { OrdersPage } from './OrdersPage'

function renderAt(url: string) {
  const router = createMemoryRouter(
    [
      { path: '/pedidos', element: <OrdersPage /> },
      { path: '/pedidos/:id', element: <OrderPage /> },
    ],
    { initialEntries: [url] },
  )
  render(
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>,
  )
}

const normalize = (text: string) => text.replace(/\s/g, ' ')

describe('OrdersPage', () => {
  it('pede para escolher um cliente quando nenhum foi usado ainda', async () => {
    renderAt('/pedidos')
    expect(await screen.findByRole('heading', { name: 'Escolha um cliente' })).toBeInTheDocument()
  })

  it('lista os pedidos do cliente do mais recente para o mais antigo', async () => {
    saveSelectedClienteId(1)
    renderAt('/pedidos')

    const links = await screen.findAllByRole('link', { name: /Pedido nº/ })
    expect(links.map((link) => link.textContent)).toEqual([
      expect.stringContaining('Pedido nº 5'),
      expect.stringContaining('Pedido nº 2'),
      expect.stringContaining('Pedido nº 1'),
    ])
    expect(within(links[1]).getByText('Cancelado')).toBeInTheDocument()
    expect(within(links[2]).getByText('Entregue')).toBeInTheDocument()
  })

  it('troca de cliente e mostra os pedidos dele', async () => {
    const user = userEvent.setup()
    saveSelectedClienteId(1)
    renderAt('/pedidos')
    await screen.findAllByRole('link', { name: /Pedido nº 5/ })

    expect(screen.getByText('Maria Exemplo')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Trocar perfil' }))
    const dialog = screen.getByRole('dialog', { name: 'Quem está pedindo?' })
    await user.click(await within(dialog).findByRole('radio', { name: /João Teste/ }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Pedido nº 4/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Pedido nº 5/ })).not.toBeInTheDocument()
    expect(screen.getByText('João Teste')).toBeInTheDocument()
  })

  it('sem perfil salvo, escolhe um pelo estado vazio', async () => {
    const user = userEvent.setup()
    renderAt('/pedidos')
    await user.click(await screen.findByRole('button', { name: 'Escolher perfil' }))
    const dialog = screen.getByRole('dialog', { name: 'Quem está pedindo?' })
    await user.click(await within(dialog).findByRole('radio', { name: /Maria Exemplo/ }))
    expect(await screen.findByRole('link', { name: /Pedido nº 5/ })).toBeInTheDocument()
  })

  it('mostra o estado vazio quando o cliente ainda não pediu', async () => {
    server.use(http.get('*/api/pedidos', () => HttpResponse.json([])))
    saveSelectedClienteId(1)
    renderAt('/pedidos')
    expect(await screen.findByRole('heading', { name: 'Nenhum pedido ainda' })).toBeInTheDocument()
  })

  it('não oferece pedir de novo um pedido cancelado', async () => {
    saveSelectedClienteId(1)
    renderAt('/pedidos')
    await screen.findAllByRole('link', { name: /Pedido nº/ })
    expect(screen.getAllByRole('button', { name: /^Pedir de novo/ })).toHaveLength(2)
    expect(
      screen.queryByRole('button', { name: 'Pedir de novo os itens do pedido nº 2' }),
    ).not.toBeInTheDocument()
  })

  it('pede de novo: coloca os itens no carrinho e leva ao checkout', async () => {
    const user = userEvent.setup()
    saveSelectedClienteId(1)
    renderAt('/pedidos')

    await user.click(
      await screen.findByRole('button', { name: 'Pedir de novo os itens do pedido nº 1' }),
    )
    expect(await screen.findByText('3 itens adicionados ao carrinho.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Revisar e finalizar' })).toHaveAttribute(
      'href',
      '/checkout',
    )
  })

  it('abre o detalhe com os valores do momento da compra (RN-007)', async () => {
    const user = userEvent.setup()
    saveSelectedClienteId(1)
    renderAt('/pedidos')

    await user.click(await screen.findByRole('link', { name: /Pedido nº 1/ }))

    expect(await screen.findByRole('heading', { name: 'Pedido nº 1' })).toBeInTheDocument()
    const total = screen.getByRole('row', { name: /Total/ })
    expect(total).toHaveTextContent(normalize(formatCurrency(78)))
    expect(screen.getByRole('button', { name: 'Imprimir comprovante' })).toBeInTheDocument()
  })

  it('comprovante mostra o nome da compra mesmo sem a API de clientes', async () => {
    server.use(
      http.get('*/api/clientes/:id', () =>
        HttpResponse.json({ message: 'fora do ar' }, { status: 500 }),
      ),
    )
    renderAt('/pedidos/1')

    expect(await screen.findByRole('heading', { name: 'Pedido nº 1' })).toBeInTheDocument()
    expect(screen.getByText('Maria Exemplo')).toBeInTheDocument()
  })

  it('mostra erro quando o pedido não existe', async () => {
    renderAt('/pedidos/999')
    expect(await screen.findByRole('alert')).toHaveTextContent('Pedido não encontrado.')
    expect(screen.queryByRole('button', { name: /Tentar novamente/ })).not.toBeInTheDocument()
  })
})
