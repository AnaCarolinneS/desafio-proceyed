import { createBrowserRouter } from 'react-router'
import { CatalogPage } from '../features/catalog/CatalogPage'
import { DeliveryLayout } from './layouts/DeliveryLayout'

export const routes = [
  {
    path: '/',
    element: <DeliveryLayout />,
    children: [{ index: true, element: <CatalogPage /> }],
  },
]

export const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
