import { ShoppingBag, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { formatCurrency } from '../../shared/lib/formatCurrency'
import { Button } from '../../shared/ui/Button'
import { ProductImage } from '../catalog/ProductImage'
import { useCart } from './CartContext'
import { itemSubtotal, type CartItem } from './cartReducer'
import styles from './CartSummary.module.css'
import { Stepper } from './Stepper'

// Tempo para desfazer: suficiente para perceber o engano sem deixar a faixa para sempre
const UNDO_MS = 5000

type Desfazer = { mensagem: string; items: CartItem[] }

type CartSummaryProps = {
  title?: string
  // Acao principal (ex.: ir para o checkout), mostrada so quando ha itens
  action?: ReactNode
}

export function CartSummary({ title = 'Seu pedido', action }: CartSummaryProps) {
  const { state, dispatch, total, locked } = useCart()
  const titleId = useId()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [desfazer, setDesfazer] = useState<Desfazer | null>(null)
  const limpou = useRef(false)

  useEffect(() => {
    if (!desfazer) return
    const timer = setTimeout(() => setDesfazer(null), UNDO_MS)
    return () => clearTimeout(timer)
  }, [desfazer])

  // O botao some junto com os itens: o foco vai para o titulo em vez de cair no <body>.
  // Feito depois da renderizacao, quando o botao ja saiu da tela.
  useEffect(() => {
    if (limpou.current && state.items.length === 0) {
      limpou.current = false
      titleRef.current?.focus()
    }
  }, [state.items.length])

  function limpar() {
    limpou.current = true
    setDesfazer({ mensagem: 'Carrinho limpo.', items: state.items })
    dispatch({ type: 'clear' })
  }

  function mudarQuantidade(item: CartItem, quantidade: number) {
    // Guarda o carrinho inteiro: o "Desfazer" devolve o item na mesma posicao
    if (quantidade === 0)
      setDesfazer({ mensagem: `${item.nome} saiu do carrinho.`, items: state.items })
    dispatch({ type: 'setQuantity', produtoId: item.produtoId, quantidade })
  }

  function desfazerRemocao() {
    if (!desfazer) return
    dispatch({ type: 'restore', items: desfazer.items })
    setDesfazer(null)
    titleRef.current?.focus()
  }

  return (
    <section aria-labelledby={titleId} className={styles.summary}>
      <h2 id={titleId} ref={titleRef} tabIndex={-1} className={styles.title}>
        {title}
      </h2>
      {/* Sempre montado: leitores de tela so anunciam mudancas em regioes que ja existiam */}
      <div role="status" className={desfazer ? styles.undo : undefined}>
        {desfazer && (
          <>
            <span>{desfazer.mensagem}</span>
            <Button variant="ghost" className={styles.undoButton} onClick={desfazerRemocao}>
              <Undo2 size={16} aria-hidden="true" />
              Desfazer
            </Button>
          </>
        )}
      </div>

      {state.items.length === 0 ? (
        <div className={styles.empty}>
          <ShoppingBag size={32} aria-hidden="true" />
          <p>Seu carrinho está vazio.</p>
          <p className={styles.hint}>Adicione pratos do cardápio para montar o pedido.</p>
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {state.items.map((item) => (
              <li key={item.produtoId} className={styles.item}>
                <ProductImage
                  nome={item.nome}
                  categoria={item.categoria}
                  imagemUrl={item.imagemUrl}
                  className={styles.thumb}
                  iconSize={22}
                  sizes="56px"
                  decorative
                />
                <div className={styles.info}>
                  <span className={styles.name}>{item.nome}</span>
                  <span className={styles.unit}>{formatCurrency(item.preco)} cada</span>
                </div>
                <span className={styles.subtotal}>{formatCurrency(itemSubtotal(item))}</span>
                <div className={styles.stepper}>
                  <Stepper
                    label={item.nome}
                    value={item.quantidade}
                    max={item.estoque}
                    onChange={(quantidade) => mudarQuantidade(item, quantidade)}
                    disabled={locked}
                  />
                </div>
              </li>
            ))}
          </ul>
          <Button variant="ghost" className={styles.clear} onClick={limpar} disabled={locked}>
            <Trash2 size={16} aria-hidden="true" />
            Limpar carrinho
          </Button>
          <div className={styles.total}>
            <span>Total</span>
            <span className={styles.totalValue}>{formatCurrency(total)}</span>
          </div>
          <p className={styles.hint}>
            O valor final é confirmado pelo restaurante ao fechar o pedido.
          </p>
          {action}
        </>
      )}
    </section>
  )
}
