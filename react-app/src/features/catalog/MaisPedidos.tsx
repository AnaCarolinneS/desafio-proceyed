import { ChevronLeft, ChevronRight, Flame } from 'lucide-react'
import type { Produto } from '../../shared/api/schemas'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { useScrollArrows } from '../../shared/lib/useScrollArrows'
import styles from './MaisPedidos.module.css'
import { ProductImage } from './ProductImage'

type MaisPedidosProps = {
  produtos: Produto[]
  onOpen: (produto: Produto) => void
}

export function MaisPedidos({ produtos, onOpen }: MaisPedidosProps) {
  // No celular a faixa rola na horizontal; no desktop os quatro cabem e as setas somem.
  const { setLista, inicio, fim, medir, rolar } = useScrollArrows<HTMLOListElement>(produtos)

  return (
    <section aria-labelledby="mais-pedidos" className={styles.section}>
      <h2 id="mais-pedidos" className={styles.title}>
        <Flame size={20} aria-hidden="true" />
        Mais pedidos
      </h2>
      <div className={fim ? styles.carousel : `${styles.carousel} ${styles.temMais}`}>
        {!inicio && (
          <button
            type="button"
            className={`${styles.arrow} ${styles.prev}`}
            aria-label="Ver mais pedidos anteriores"
            onClick={() => rolar(-1)}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
        )}
        <ol ref={setLista} className={styles.list} onScroll={medir}>
          {produtos.map((produto, index) => (
            <li key={produto.id}>
              <button
                type="button"
                className={styles.item}
                aria-haspopup="dialog"
                onClick={() => onOpen(produto)}
              >
                <ProductImage
                  nome=""
                  categoria={produto.categoria}
                  imagemUrl={produto.imagemUrl}
                  className={styles.media}
                  iconSize={28}
                  sizes="64px"
                />
                <span className={styles.info}>
                  <span className={styles.rank} aria-hidden="true">
                    {index + 1}º
                  </span>
                  <span className={styles.name}>{produto.nome}</span>
                  <span className={styles.price}>{formatCurrency(produto.preco)}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        {!fim && (
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label="Ver mais pedidos seguintes"
            onClick={() => rolar(1)}
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  )
}
