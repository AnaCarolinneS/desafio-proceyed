import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { server } from '../../mocks/node'
import { seedProdutos } from '../../mocks/seed'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { CartProvider } from '../cart/CartProvider'
import { saveSelectedClienteId } from '../customers/selectedCliente'
import { DeliveryLayout } from '../../app/layouts/DeliveryLayout'
import { CatalogPage } from './CatalogPage'

function renderCatalog(url = '/') {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <DeliveryLayout />,
        children: [{ index: true, element: <CatalogPage /> }],
      },
    ],
    { initialEntries: [url] },
  )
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
    expect(await screen.findByText('2 produtos')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Água com gás Perrier' })).toBeInTheDocument()
  })

  it('filtra por categoria', async () => {
    renderCatalog()
    await waitForCatalog()
    const chip = screen.getByRole('button', { name: 'Bebidas' })
    await userEvent.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('8 produtos')).toBeInTheDocument()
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

    await user.click(screen.getByRole('button', { name: 'Carrinho vazio' }))
    const vazio = screen.getByRole('dialog', { name: 'Carrinho' })
    expect(within(vazio).getByText('Seu carrinho está vazio.')).toBeInTheDocument()
    await user.click(within(vazio).getByRole('button', { name: 'Fechar carrinho' }))

    await user.click(
      screen.getByRole('button', { name: 'Adicionar Risoto de cogumelos ao carrinho' }),
    )
    const aumentar = screen.getByRole('button', { name: 'Aumentar Risoto de cogumelos' })
    expect(aumentar).toHaveFocus()
    await user.click(aumentar)

    // 2 x R$ 58,00. O Intl usa espaco inseparavel; o matcher normaliza so o texto recebido.
    const total = formatCurrency(116).replace(/\s/g, ' ')
    await user.click(screen.getByRole('button', { name: 'Carrinho, 2 itens' }))
    expect(screen.getByRole('dialog', { name: 'Carrinho' })).toHaveTextContent(
      `2 unidadesLimpar carrinhoTotal${total}`,
    )
    // Miniatura decorativa: o nome ja esta ao lado, entao alt vazio
    const thumb = screen.getByRole('dialog', { name: 'Carrinho' }).querySelector('li img')
    expect(thumb).toHaveAttribute('src', expect.stringContaining('risoto'))
    expect(thumb).toHaveAttribute('alt', '')
  })

  it('limpa o carrinho de uma vez', async () => {
    const user = userEvent.setup()
    renderCatalog()
    await waitForCatalog()
    await user.click(
      screen.getByRole('button', { name: 'Adicionar Risoto de cogumelos ao carrinho' }),
    )
    await user.click(screen.getByRole('button', { name: 'Aumentar Risoto de cogumelos' }))

    await user.click(screen.getByRole('button', { name: 'Carrinho, 2 itens' }))
    const dialog = screen.getByRole('dialog', { name: 'Carrinho' })
    await user.click(within(dialog).getByRole('button', { name: 'Limpar carrinho' }))

    expect(within(dialog).getByText('Seu carrinho está vazio.')).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'Seu pedido' })).toHaveFocus()
    expect(screen.getByText('Carrinho limpo.')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Adicionar Risoto de cogumelos ao carrinho' }),
    ).toBeInTheDocument()
  })

  it('desfaz a remoção de um item', async () => {
    const user = userEvent.setup()
    renderCatalog()
    await waitForCatalog()
    await user.click(
      screen.getByRole('button', { name: 'Adicionar Risoto de cogumelos ao carrinho' }),
    )

    await user.click(screen.getByRole('button', { name: 'Carrinho, 1 item' }))
    const dialog = screen.getByRole('dialog', { name: 'Carrinho' })
    await user.click(within(dialog).getByRole('button', { name: 'Remover Risoto de cogumelos' }))
    expect(within(dialog).getByText('Seu carrinho está vazio.')).toBeInTheDocument()
    expect(within(dialog).getByRole('status')).toHaveTextContent(
      'Risoto de cogumelos saiu do carrinho.',
    )

    await user.click(within(dialog).getByRole('button', { name: 'Desfazer' }))
    expect(within(dialog).getByText('Risoto de cogumelos')).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'Seu pedido' })).toHaveFocus()
  })

  it('no desktop, abre a aba do carrinho ao adicionar', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('matchMedia', (media: string) => ({ matches: true, media }))
    renderCatalog()
    await waitForCatalog()

    await user.click(
      screen.getByRole('button', { name: 'Adicionar Risoto de cogumelos ao carrinho' }),
    )
    expect(screen.getByRole('dialog', { name: 'Carrinho' })).toHaveTextContent(
      'Risoto de cogumelos',
    )
    vi.unstubAllGlobals()
  })

  it('no celular, adicionar não abre o carrinho: a barra do rodapé mostra o total', async () => {
    const user = userEvent.setup()
    renderCatalog()
    await waitForCatalog()

    await user.click(
      screen.getByRole('button', { name: 'Adicionar Risoto de cogumelos ao carrinho' }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /1 item\s*Ver carrinho/ })).toBeInTheDocument()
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
    expect(screen.getByRole('button', { name: 'Carrinho, 2 itens' })).toBeInTheDocument()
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

  it('mostra os mais pedidos só sem filtros e abre o detalhe por eles', async () => {
    const user = userEvent.setup()
    renderCatalog()
    const faixa = await screen.findByRole('region', { name: 'Mais pedidos' })
    expect(within(faixa).getAllByRole('listitem')).toHaveLength(4)

    await user.click(within(faixa).getByRole('button', { name: /Bruschetta de tomate/ }))
    expect(screen.getByRole('dialog', { name: 'Bruschetta de tomate' })).toBeInTheDocument()
  })

  it('esconde os mais pedidos ao filtrar', async () => {
    renderCatalog('/?categoria=Bebidas')
    await screen.findByText('8 produtos')
    expect(screen.queryByRole('region', { name: 'Mais pedidos' })).not.toBeInTheDocument()
  })

  it('segue funcionando sem a faixa se a API de pedidos falhar', async () => {
    server.use(http.get('*/api/pedidos', () => HttpResponse.json({}, { status: 500 })))
    renderCatalog()
    await waitForCatalog()
    expect(screen.queryByRole('region', { name: 'Mais pedidos' })).not.toBeInTheDocument()
  })

  it('favorita um prato e filtra pelos favoritos', async () => {
    const user = userEvent.setup()
    renderCatalog()
    await waitForCatalog()

    await user.click(screen.getByRole('button', { name: 'Favoritos' }))
    expect(screen.getByText('Nenhum favorito ainda')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ver cardápio completo' }))
    const coracao = screen.getByRole('button', { name: 'Favoritar Pudim de leite' })
    await user.click(coracao)
    expect(coracao).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Favoritos' }))
    expect(screen.getByText('1 produto')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Pudim de leite' })).toBeInTheDocument()
  })

  it('cumprimenta o cliente salvo com o endereço de entrega', async () => {
    saveSelectedClienteId(1)
    renderCatalog()
    expect(await screen.findByText('Olá, Maria!')).toBeInTheDocument()
    expect(screen.getByText(/^Entregar em /)).toBeInTheDocument()
  })

  it('troca o perfil pela saudação', async () => {
    const user = userEvent.setup()
    saveSelectedClienteId(1)
    renderCatalog()
    await screen.findByText('Olá, Maria!')

    await user.click(screen.getByRole('button', { name: 'Trocar perfil' }))
    const dialog = screen.getByRole('dialog', { name: 'Quem está pedindo?' })
    await user.click(await within(dialog).findByRole('radio', { name: /João Teste/ }))
    expect(await screen.findByText('Olá, João!')).toBeInTheDocument()
  })

  it('abre os dados do cliente pela saudação e permite editar', async () => {
    const user = userEvent.setup()
    saveSelectedClienteId(1)
    renderCatalog()
    await user.click(await screen.findByRole('button', { name: /Olá, Maria!/ }))

    const dialog = screen.getByRole('dialog', { name: 'Meus dados' })
    expect(within(dialog).getByText('Maria Exemplo')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Editar dados' }))

    const nome = within(dialog).getByRole('textbox', { name: /Nome completo/ })
    expect(nome).toHaveValue('Maria Exemplo')
    await user.clear(nome)
    await user.type(nome, 'Mariana Exemplo')
    await user.click(within(dialog).getByRole('button', { name: 'Salvar alterações' }))

    expect(await within(dialog).findByText('Mariana Exemplo')).toBeInTheDocument()
    expect(screen.getByText('Olá, Mariana!')).toBeInTheDocument()
    expect(screen.getByText('Dados atualizados.')).toBeInTheDocument()
  })

  it('sem cliente salvo, não mostra saudação', async () => {
    renderCatalog()
    await waitForCatalog()
    expect(screen.queryByText(/^Olá,/)).not.toBeInTheDocument()
  })
})
