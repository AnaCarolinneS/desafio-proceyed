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

// Fonte unica das UFs: o formulario e o mock da API validam com a mesma lista.
export const UFS = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
] as const

export const enderecoSchema = z.object({
  cep: z.string().regex(/^\d{5}-?\d{3}$/),
  logradouro: z.string().min(1),
  numero: z.string().min(1),
  complemento: z.string().optional(),
  bairro: z.string().min(1),
  cidade: z.string().min(1),
  uf: z.enum(UFS),
})
export type Endereco = z.infer<typeof enderecoSchema>

export const clienteSchema = z.object({
  id: z.number().int().positive(),
  nome: z.string().min(1),
  email: z.email(),
  telefone: z.string().min(1),
  endereco: enderecoSchema,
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

export const statusPedidoSchema = z.enum([
  'RECEBIDO',
  'EM_PREPARO',
  'SAIU_PARA_ENTREGA',
  'ENTREGUE',
  'CANCELADO',
])
export type StatusPedido = z.infer<typeof statusPedidoSchema>

export const pedidoSchema = z.object({
  id: z.number().int().positive(),
  clienteId: z.number().int().positive(),
  dataCriacao: z.iso.datetime(),
  status: statusPedidoSchema,
  // Copia do endereco no momento da compra: editar o cliente depois nao altera pedidos antigos.
  enderecoEntrega: enderecoSchema,
  // Nome no momento da compra, pelo mesmo motivo. Opcional para aceitar uma API que
  // ainda nao o envie: nesse caso o comprovante busca o cliente atual.
  nomeCliente: z.string().min(1).optional(),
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
