import type { StatusPedido } from '../../shared/api/schemas'

export const STATUS_LABEL: Record<StatusPedido, string> = {
  RECEBIDO: 'Recebido',
  EM_PREPARO: 'Em preparo',
  SAIU_PARA_ENTREGA: 'Saiu para entrega',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}

export const STATUS_TONE: Record<StatusPedido, 'neutral' | 'success' | 'warning' | 'danger'> = {
  RECEBIDO: 'neutral',
  EM_PREPARO: 'warning',
  SAIU_PARA_ENTREGA: 'warning',
  ENTREGUE: 'success',
  CANCELADO: 'danger',
}
