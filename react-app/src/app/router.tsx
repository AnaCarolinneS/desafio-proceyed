import { createBrowserRouter } from 'react-router'
import { CatalogPage } from '../features/catalog/CatalogPage'
import { CheckoutPage } from '../features/checkout/CheckoutPage'
import { OrderPage } from '../features/orders/OrderPage'
import { OrdersPage } from '../features/orders/OrdersPage'
import { DeliveryLayout } from './layouts/DeliveryLayout'

export const routes = [
  {
    path: '/',
    element: <DeliveryLayout />,
    children: [
      { index: true, element: <CatalogPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'pedidos', element: <OrdersPage /> },
      { path: 'pedidos/:id', element: <OrderPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
