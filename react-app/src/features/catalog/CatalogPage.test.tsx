import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { server } from '../../mocks/node'
import { seedProdutos } from '../../mocks/seed'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { CartProvider } from '../cart/CartProvider'
import { CatalogPage } from './CatalogPage'

function renderCatalog(url = '/') {
  const router = createMemoryRouter([{ path: '/', element: <CatalogPage /> }], {
    initialEntries: [url],
  })
  render(
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>,
  )
}

const waitForCatalog = () => screen.findByRole('heading', { name: 'Risoto de cogumelos' })

describe('CatalogPage', () => {
  it('mostra o loading e depois os produtos', async () => {
    renderCatalog()
    expect(screen.getByText('Carregando cardápio…')).toBeInTheDocument()
    await waitForCatalog()
    expect(screen.getByText(`${seedProdutos.length} produtos`)).toBeInTheDocument()
  })

  it('marca indisponibilidade com texto, não só com cor', async () => {
    renderCatalog()
    await waitForCatalog()
    const card = screen.getByRole('heading', { name: 'Salada da horta' }).closest('article')!
    expect(within(card).getByText('Indisponível')).toBeInTheDocument()
  })

  it('busca por nome sem depender de acento', async () => {
    renderCatalog()
    await waitForCatalog()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar no cardápio' }), 'agua')
    expect(await screen.findByText('1 produto')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Água com gás' })).toBeInTheDocument()
  })

  it('filtra por categoria', async () => {
    renderCatalog()
    await waitForCatalog()
    const chip = screen.getByRole('button', { name: 'Bebidas' })
    await userEvent.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('4 produtos')).toBeInTheDocument()
  })

  it('lê os filtros da URL', async () => {
    renderCatalog('/?q=risoto')
    await waitForCatalog()
    expect(screen.getByRole('searchbox')).toHaveValue('risoto')
    expect(screen.getByText('1 produto')).toBeInTheDocument()
  })

  it('mostra estado sem resultados e limpa os filtros', async () => {
    renderCatalog('/?q=lasanha&categoria=Bebidas')
    await screen.findByText('Nenhum produto encontrado')
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(await screen.findByText(`${seedProdutos.length} produtos`)).toBeInTheDocument()
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })

  it('mostra erro da API e recupera ao tentar de novo', async () => {
    server.use(
      http.get(
        '*/api/produtos',
        () =>
          HttpResponse.json(
            {
              timestamp: '',
              status: 503,
              error: 'Service Unavailable',
              message: 'Cozinha fora do ar.',
              path: '/api/produtos',
            },
            { status: 503 },
          ),
        { once: true },
      ),
    )
    renderCatalog()
    expect(await screen.findByRole('alert')).toHaveTextContent('Cozinha fora do ar.')
    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    await waitForCatalog()
  })

  it('adiciona ao carrinho, ajusta a quantidade e atualiza o total', async () => {
    const user = userEvent.setup()
    renderCatalog()
    await waitForCatalog()
    const carrinho = screen.getByRole('complementary', { name: 'Carrinho' })
    expect(within(carrinho).getByText('Seu carrinho está vazio.')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Adicionar Risoto de cogumelos ao carrinho' }),
    )
    const aumentar = screen.getAllByRole('button', { name: 'Aumentar Risoto de cogumelos' })[0]
    expect(aumentar).toHaveFocus()
    await user.click(aumentar)

    // 2 x R$ 58,00. O Intl usa espaco inseparavel; o matcher normaliza so o texto recebido.
    const total = formatCurrency(116).replace(/\s/g, ' ')
    expect(carrinho).toHaveTextContent(`2 unidadesTotal${total}`)
  })

  it('não oferece adicionar produto indisponível', async () => {
    renderCatalog()
    await waitForCatalog()
    expect(
      screen.queryByRole('button', { name: 'Adicionar Salada da horta ao carrinho' }),
    ).not.toBeInTheDocument()
  })

  it('abre o detalhe ao clicar no produto e adiciona a quantidade escolhida', async () => {
    const user = userEvent.setup()
    renderCatalog()
    await waitForCatalog()

    await user.click(screen.getByRole('button', { name: 'Risoto de cogumelos' }))
    const dialog = screen.getByRole('dialog', { name: 'Risoto de cogumelos' })
    expect(
      within(dialog).getByText('Arbóreo, cogumelos salteados, parmesão e sálvia.'),
    ).toBeVisible()

    const diminuir = within(dialog).getByRole('button', { name: 'Diminuir Risoto de cogumelos' })
    expect(diminuir).toHaveAttribute('aria-disabled', 'true')
    await user.click(within(dialog).getByRole('button', { name: 'Aumentar Risoto de cogumelos' }))
    await user.click(within(dialog).getByRole('button', { name: /^Adicionar ·/ }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('2 × Risoto de cogumelos adicionado ao carrinho.')).toBeInTheDocument()
    const carrinho = screen.getByRole('complementary', { name: 'Carrinho' })
    expect(carrinho).toHaveTextContent('2 unidades')
  })

  it('mostra no detalhe que o produto está indisponível, sem botão de adicionar', async () => {
    const user = userEvent.setup()
    renderCatalog()
    await waitForCatalog()

    await user.click(screen.getByRole('button', { name: 'Salada da horta' }))
    const dialog = screen.getByRole('dialog', { name: 'Salada da horta' })
    expect(within(dialog).getByText(/não está disponível no momento/)).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: /^Adicionar/ })).not.toBeInTheDocument()
  })
})
