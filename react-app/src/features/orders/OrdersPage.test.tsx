import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { formatCurrency } from '../../shared/lib/formatCurrency'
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
  render(<RouterProvider router={router} />)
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
      expect.stringContaining('Pedido nº 2'),
      expect.stringContaining('Pedido nº 1'),
    ])
    expect(within(links[0]).getByText('Cancelado')).toBeInTheDocument()
    expect(within(links[1]).getByText('Entregue')).toBeInTheDocument()
  })

  it('troca de cliente e mostra o estado vazio', async () => {
    const user = userEvent.setup()
    saveSelectedClienteId(1)
    renderAt('/pedidos')
    await screen.findAllByRole('link', { name: /Pedido nº/ })

    await user.selectOptions(screen.getByRole('combobox', { name: 'Pedidos de' }), 'João Teste')
    expect(await screen.findByRole('heading', { name: 'Nenhum pedido ainda' })).toBeInTheDocument()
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

  it('mostra erro quando o pedido não existe', async () => {
    renderAt('/pedidos/999')
    expect(await screen.findByRole('alert')).toHaveTextContent('Pedido não encontrado.')
    expect(screen.queryByRole('button', { name: /Tentar novamente/ })).not.toBeInTheDocument()
  })
})
