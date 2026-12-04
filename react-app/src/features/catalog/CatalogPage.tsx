import { Heart, SearchX, UtensilsCrossed } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { Sheet } from '../../shared/ui/Sheet'
import type { Produto } from '../../shared/api/schemas'
import { useApi } from '../../shared/api/useApi'
import { Button } from '../../shared/ui/Button'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorState } from '../../shared/ui/ErrorState'
import { CartBar } from '../cart/CartBar'
import { useCartDrawer } from '../cart/CartDrawerContext'
import { Saudacao } from '../customers/Saudacao'
import { useFavoritos } from '../favorites/favoritesStore'
import { getTodosPedidos } from '../orders/api'
import { getProdutos } from './api'
import { CategoryChips } from './CategoryChips'
import styles from './CatalogPage.module.css'
import { filterProdutos, listCategorias } from './filterProdutos'
import { MaisPedidos } from './MaisPedidos'
import { rankMaisPedidos } from './rankMaisPedidos'
import { ProductCard } from './ProductCard'
import { ProductCardSkeleton } from './ProductCardSkeleton'
import { PRODUCT_DETAIL_TITLE_ID, ProductDetail } from './ProductDetail'
import { SearchBar } from './SearchBar'
import { useCatalogFilters } from './useCatalogFilters'

const SKELETON_COUNT = 6
const EMPTY: Produto[] = []

export function CatalogPage() {
  const { state, retry } = useApi(getProdutos)
  // Secundario: se falhar, a faixa some e o cardapio segue normal.
  const { state: pedidosState } = useApi(getTodosPedidos)
  const filters = useCatalogFilters()
  // Mantem a digitacao fluida: o input atualiza na hora e a lista filtra em seguida.
  const busca = useDeferredValue(filters.busca)
  const cartDrawer = useCartDrawer()
  const favoritos = useFavoritos()
  const [detalhe, setDetalhe] = useState<Produto | null>(null)
  const [aviso, setAviso] = useState('')

  const produtos = state.status === 'success' ? state.data : EMPTY
  const categorias = useMemo(() => listCategorias(produtos), [produtos])
  const visiveis = useMemo(
    () =>
      filterProdutos(produtos, {
        busca,
        categoria: filters.categoria,
        somenteIds: filters.favoritos ? favoritos : undefined,
      }),
    [produtos, busca, filters.categoria, filters.favoritos, favoritos],
  )
  const maisPedidos = useMemo(
    () =>
      pedidosState.status === 'success' ? rankMaisPedidos(pedidosState.data, produtos) : EMPTY,
    [pedidosState, produtos],
  )

  return (
    <div className={styles.layout}>
      <div>
        <div className={styles.heading}>
          <Saudacao />
          <h1 className={styles.title}>Cardápio</h1>
          <p className={styles.subtitle}>Escolha seus pratos e monte o pedido.</p>
        </div>

        <div className={styles.toolbar}>
          <SearchBar value={filters.busca} onChange={filters.setBusca} />
          {state.status === 'success' && (
            <CategoryChips
              categorias={categorias}
              selected={filters.categoria}
              favoritos={filters.favoritos}
              onSelect={filters.setCategoria}
              onSelectFavoritos={filters.showFavoritos}
            />
          )}
        </div>

        {(state.status === 'loading' || state.status === 'idle') && (
          <div aria-busy="true">
            <p role="status" className="visually-hidden">
              Carregando cardápio…
            </p>
            <ul className={styles.grid}>
              {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <li key={index}>
                  <ProductCardSkeleton />
                </li>
              ))}
            </ul>
          </div>
        )}

        {state.status === 'error' && (
          <ErrorState
            title="Não foi possível carregar o cardápio"
            message={state.error.message}
            onRetry={retry}
          />
        )}

        {state.status === 'empty' && (
          <EmptyState
            icon={UtensilsCrossed}
            title="Cardápio indisponível"
            description="Nenhum produto foi cadastrado ainda. Volte mais tarde."
          />
        )}

        {state.status === 'success' && (
          <>
            {!filters.hasFilters && maisPedidos.length > 0 && (
              <MaisPedidos produtos={maisPedidos} onOpen={setDetalhe} />
            )}
            <p role="status" className={styles.count}>
              {visiveis.length === 1 ? '1 produto' : `${visiveis.length} produtos`}
            </p>
            {visiveis.length > 0 ? (
              <ul className={styles.grid}>
                {visiveis.map((produto) => (
                  <li key={produto.id}>
                    <ProductCard produto={produto} onOpen={setDetalhe} />
                  </li>
                ))}
              </ul>
            ) : filters.favoritos && favoritos.size === 0 && !filters.busca ? (
              <EmptyState
                icon={Heart}
                title="Nenhum favorito ainda"
                description="Toque no coração de um prato para guardá-lo aqui e achar mais rápido da próxima vez."
                action={
                  <Button variant="secondary" onClick={filters.clear}>
                    Ver cardápio completo
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={SearchX}
                title="Nenhum produto encontrado"
                description={
                  filters.busca
                    ? `Não achamos nada para "${filters.busca}" com os filtros atuais.`
                    : 'Não há produtos nesta categoria.'
                }
                action={
                  <Button variant="secondary" onClick={filters.clear}>
                    Limpar filtros
                  </Button>
                }
              />
            )}
          </>
        )}
      </div>

      <Sheet
        open={detalhe !== null}
        onClose={() => setDetalhe(null)}
        labelledBy={PRODUCT_DETAIL_TITLE_ID}
        closeLabel="Fechar detalhes"
      >
        {detalhe && (
          <ProductDetail
            produto={detalhe}
            onAdded={(produto, quantidade) => {
              setDetalhe(null)
              setAviso(`${quantidade} × ${produto.nome} adicionado ao carrinho.`)
              cartDrawer.notifyAdded()
            }}
          />
        )}
      </Sheet>
      {/* Confirma a adicao para leitores de tela; visualmente a CartBar/carrinho ja muda */}
      <p role="status" className="visually-hidden">
        {aviso}
      </p>

      <CartBar onOpen={cartDrawer.open} />
    </div>
  )
}
