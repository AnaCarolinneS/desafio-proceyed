import { z } from 'zod'

export const produtoSchema = z.object({
  id: z.number().int().positive(),
  nome: z.string().min(1),
  descricao: z.string(),
  preco: z.number().nonnegative(),
  categoria: z.string().min(1),
  imagemUrl: z.string().nullable(),
  disponivel: z.boolean(),
  estoque: z.number().int().nonnegative(),
})
export const produtosSchema = z.array(produtoSchema)
export type Produto = z.infer<typeof produtoSchema>

export const clienteSchema = z.object({
  id: z.number().int().positive(),
  nome: z.string().min(1),
  email: z.email(),
  telefone: z.string().min(1),
})
export const clientesSchema = z.array(clienteSchema)
export type Cliente = z.infer<typeof clienteSchema>

export const clienteInputSchema = clienteSchema.omit({ id: true })
export type ClienteInput = z.infer<typeof clienteInputSchema>

export const itemPedidoSchema = z.object({
  produtoId: z.number().int().positive(),
  nomeProduto: z.string(),
  quantidade: z.number().int().positive(),
  precoUnitario: z.number().nonnegative(),
  subtotal: z.number().nonnegative(),
})

export const pedidoSchema = z.object({
  id: z.number().int().positive(),
  clienteId: z.number().int().positive(),
  dataCriacao: z.iso.datetime(),
  itens: z.array(itemPedidoSchema).min(1),
  total: z.number().nonnegative(),
})
export const pedidosSchema = z.array(pedidoSchema)
export type Pedido = z.infer<typeof pedidoSchema>

// O front envia apenas ids e quantidades; preco e total sao sempre calculados no servidor.
export const pedidoInputSchema = z.object({
  clienteId: z.number().int().positive(),
  itens: z
    .array(
      z.object({
        produtoId: z.number().int().positive(),
        quantidade: z.number().int().positive(),
      }),
    )
    .min(1),
})
export type PedidoInput = z.infer<typeof pedidoInputSchema>

export const apiErrorSchema = z.object({
  timestamp: z.string(),
  status: z.number(),
  error: z.string(),
  message: z.string(),
  path: z.string(),
})
export type ApiErrorBody = z.infer<typeof apiErrorSchema>
