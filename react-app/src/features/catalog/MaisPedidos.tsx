import { ChevronLeft, ChevronRight, Flame } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Produto } from '../../shared/api/schemas'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import styles from './MaisPedidos.module.css'
import { ProductImage } from './ProductImage'

type MaisPedidosProps = {
  produtos: Produto[]
  onOpen: (produto: Produto) => void
}

export function MaisPedidos({ produtos, onOpen }: MaisPedidosProps) {
  const listRef = useRef<HTMLOListElement>(null)
  // No celular a faixa rola na horizontal; as setas mostram que ha mais conteudo
  // ao lado e somem quando chega na ponta.
  const [pontas, setPontas] = useState({ inicio: true, fim: produtos.length < 2 })

  function atualizarPontas() {
    const list = listRef.current
    if (!list) return
    setPontas({
      inicio: list.scrollLeft <= 1,
      fim: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
    })
  }

  useEffect(() => {
    window.addEventListener('resize', atualizarPontas)
    return () => window.removeEventListener('resize', atualizarPontas)
  }, [])

  function rolar(direcao: 1 | -1) {
    const list = listRef.current
    list?.scrollBy({ left: direcao * list.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section aria-labelledby="mais-pedidos" className={styles.section}>
      <h2 id="mais-pedidos" className={styles.title}>
        <Flame size={20} aria-hidden="true" />
        Mais pedidos
      </h2>
      <div className={pontas.fim ? styles.carousel : `${styles.carousel} ${styles.temMais}`}>
        {!pontas.inicio && (
          <button
            type="button"
            className={`${styles.arrow} ${styles.prev}`}
            aria-label="Ver mais pedidos anteriores"
            onClick={() => rolar(-1)}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
        )}
        <ol ref={listRef} className={styles.list} onScroll={atualizarPontas}>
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
        {!pontas.fim && (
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
