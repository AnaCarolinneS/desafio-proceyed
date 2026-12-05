import { createBrowserRouter } from 'react-router'
import { CatalogPage } from '../features/catalog/CatalogPage'
import { DeliveryLayout } from './layouts/DeliveryLayout'
import { NotFoundPage } from './NotFoundPage'
import { RouteError } from './RouteError'

export const routes = [
  {
    path: '/',
    element: <DeliveryLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <CatalogPage /> },
      // Fora do caminho inicial: so baixam quando a pessoa navega ate elas, e o
      // cardapio abre com menos JavaScript para processar no celular.
      {
        path: 'checkout',
        lazy: async () => ({
          Component: (await import('../features/checkout/CheckoutPage')).CheckoutPage,
        }),
      },
      {
        path: 'pedidos',
        lazy: async () => ({
          Component: (await import('../features/orders/OrdersPage')).OrdersPage,
        }),
      },
      {
        path: 'pedidos/:id',
        lazy: async () => ({ Component: (await import('../features/orders/OrderPage')).OrderPage }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
