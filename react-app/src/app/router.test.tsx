import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { CartProvider } from '../features/cart/CartProvider'
import { routes } from './router'

function renderAt(url: string) {
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  render(
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>,
  )
}

describe('rotas', () => {
  it('mostra a página não encontrada dentro do layout, com caminho de volta', async () => {
    renderAt('/endereco-que-nao-existe')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver cardápio' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
  })
})
