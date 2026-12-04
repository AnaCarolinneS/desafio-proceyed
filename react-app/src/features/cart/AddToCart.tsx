import { Plus } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Produto } from '../../shared/api/schemas'
import { Button } from '../../shared/ui/Button'
import { useCart } from './CartContext'
import { useCartDrawer } from './CartDrawerContext'
import { Stepper } from './Stepper'

type AddToCartProps = {
  produto: Produto
}

export function AddToCart({ produto }: AddToCartProps) {
  const { state, dispatch } = useCart()
  const drawer = useCartDrawer()
  const quantidade = state.items.find((item) => item.produtoId === produto.id)?.quantidade ?? 0
  const inCart = quantidade > 0

  // O botao "Adicionar" e o stepper se substituem: sem isso o foco do teclado
  // cairia no <body> a cada troca.
  const addRef = useRef<HTMLButtonElement>(null)
  const incrementRef = useRef<HTMLButtonElement>(null)
  const userChanged = useRef(false)
  useEffect(() => {
    if (!userChanged.current) return
    userChanged.current = false
    if (inCart) incrementRef.current?.focus()
    else addRef.current?.focus()
  }, [inCart])

  if (!produto.disponivel || produto.estoque === 0) return null

  if (!inCart) {
    return (
      <Button
        ref={addRef}
        aria-label={`Adicionar ${produto.nome} ao carrinho`}
        onClick={() => {
          userChanged.current = true
          dispatch({ type: 'add', produto })
          drawer.notifyAdded()
        }}
      >
        <Plus size={18} aria-hidden="true" />
        Adicionar
      </Button>
    )
  }

  return (
    <Stepper
      label={produto.nome}
      value={quantidade}
      max={produto.estoque}
      incrementRef={incrementRef}
      onChange={(value) => {
        userChanged.current = true
        dispatch({ type: 'setQuantity', produtoId: produto.id, quantidade: value })
      }}
    />
  )
}
