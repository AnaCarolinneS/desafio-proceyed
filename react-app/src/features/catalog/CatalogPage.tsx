import { SearchX, UtensilsCrossed } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { Sheet } from '../../shared/ui/Sheet'
import type { Produto } from '../../shared/api/schemas'
import { useApi } from '../../shared/api/useApi'
import { Button } from '../../shared/ui/Button'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorState } from '../../shared/ui/ErrorState'
import { CartBar } from '../cart/CartBar'
import { CartDrawer } from '../cart/CartDrawer'
import { CartSummary } from '../cart/CartSummary'
import { CheckoutLink } from '../cart/CheckoutLink'
import { getProdutos } from './api'
import { CategoryChips } from './CategoryChips'
import styles from './CatalogPage.module.css'
import { filterProdutos, listCategorias } from './filterProdutos'
import { ProductCard } from './ProductCard'
import { ProductCardSkeleton } from './ProductCardSkeleton'
import { PRODUCT_DETAIL_TITLE_ID, ProductDetail } from './ProductDetail'
import { SearchBar } from './SearchBar'
import { useCatalogFilters } from './useCatalogFilters'

const SKELETON_COUNT = 6
const EMPTY: Produto[] = []

export function CatalogPage() {
  const { state, retry } = useApi(getProdutos)
  const filters = useCatalogFilters()
  // Mantem a digitacao fluida: o input atualiza na hora e a lista filtra em seguida.
  const busca = useDeferredValue(filters.busca)
  const [cartOpen, setCartOpen] = useState(false)
  const [detalhe, setDetalhe] = useState<Produto | null>(null)
  const [aviso, setAviso] = useState('')

  const produtos = state.status === 'success' ? state.data : EMPTY
  const categorias = useMemo(() => listCategorias(produtos), [produtos])
  const visiveis = useMemo(
    () => filterProdutos(produtos, { busca, categoria: filters.categoria }),
    [produtos, busca, filters.categoria],
  )

  return (
    <div className={styles.layout}>
      <div className={styles.catalog}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Cardápio</h1>
          <p className={styles.subtitle}>Escolha seus pratos e monte o pedido.</p>
        </div>

        <div className={styles.toolbar}>
          <SearchBar value={filters.busca} onChange={filters.setBusca} />
          {state.status === 'success' && (
            <CategoryChips
              categorias={categorias}
              selected={filters.categoria}
              onSelect={filters.setCategoria}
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

      <aside className={styles.side} aria-label="Carrinho">
        <CartSummary action={<CheckoutLink />} />
      </aside>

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
            }}
          />
        )}
      </Sheet>
      {/* Confirma a adicao para leitores de tela; visualmente a CartBar/carrinho ja muda */}
      <p role="status" className="visually-hidden">
        {aviso}
      </p>

      <CartBar onOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  )
}
