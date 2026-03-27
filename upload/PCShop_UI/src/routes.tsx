import React from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import AppLayout from './AppLayout'
import HomePage from './screens/HomePage'
import { ProductListPage } from './features/catalog/ProductListPage'
import { ProductDetailPage } from './features/catalog/ProductDetailPage'
import CartPage from './features/cart/CartPage'
import CheckoutPage from './features/checkout/CheckoutPage'
import VnPayReturnPage from './features/checkout/VnPayReturnPage'
import AccountLayout from './features/account/AccountLayout'
import ProfilePage from './features/account/ProfilePage'
import AddressesPage from './features/account/AddressesPage'
import CustomerOrdersPage from './features/account/CustomerOrdersPage'
import MyPcBuilds from './features/account/MyPcBuilds'
import LoginPage from './features/auth/LoginPage'
import ProductEditPage from './features/admin/ProductEditPage'
import CustomersPage from './features/admin/CustomersPage'
import OrdersPage from './features/admin/OrdersPage'
import TransactionHistoryPage from './features/admin/TransactionHistoryPage'
import InventoryPage from './features/admin/InventoryPage'
import AdminBrandsPage from './features/admin/AdminBrandsPage'
import AdminCategoriesPage from './features/admin/AdminCategoriesPage'
import AdminProductVariantsPage from './features/admin/AdminProductVariantsPage'
import AdminVariantsPage from './features/admin/AdminVariantsPage'
import AdminLayout from './features/admin/AdminLayout'
import AdminWarrantyPolicyPage from './features/admin/AdminWarrantyPolicyPage'
import AdminWarrantyRegistrationPage from './features/admin/AdminWarrantyRegistrationPage'
import AdminWarrantyTicketPage from './features/admin/AdminWarrantyTicketPage'
import AdminWarrantyTicketDetailPage from './features/admin/AdminWarrantyTicketDetailPage'
import AdminProductItemsPage from './features/admin/AdminProductItemsPage'
import PCBuilderPage from './features/pc-builder/PCBuilderPage'
import AdminPcBuildsPage from './features/admin/AdminPcBuildsPage'
import { ShopProvider } from './contexts/ShopContext'
import AnalyticPage from './features/admin/AnalyticPage'
import AdminPcTypesPage from './features/admin/AdminPcTypesPage'

// Technician Pages
import { TechnicianPendingTasks } from './features/admin/technician/TechnicianPendingTasks'
import { TechnicianAssignedTasks } from './features/admin/technician/TechnicianAssignedTasks'
import { TechnicianHistory } from './features/admin/technician/TechnicianHistory'


const router = createBrowserRouter([
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { path: '', element: <AnalyticPage /> },
      { path: 'products', element: <ProductEditPage /> },
      { path: 'customers', element: <CustomersPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'transactions', element: <TransactionHistoryPage /> },
      { path: 'inventory', element: <InventoryPage /> },
      { path: 'brands', element: <AdminBrandsPage /> },
      { path: 'categories', element: <AdminCategoriesPage /> },
      { path: 'variants', element: <AdminProductVariantsPage /> },
      { path: 'attributes', element: <AdminVariantsPage /> },
      { path: 'warranty-policy', element: <AdminWarrantyPolicyPage /> },
      { path: 'warranty-registration', element: <AdminWarrantyRegistrationPage /> },
      { path: 'warranty-ticket', element: <AdminWarrantyTicketPage /> },
      { path: 'warranty/tickets/:id', element: <AdminWarrantyTicketDetailPage /> },
      { path: 'product-items', element: <AdminProductItemsPage /> },
      { path: 'pc-builds', element: <AdminPcBuildsPage /> },
      { path: 'pc-types', element: <AdminPcTypesPage /> },
      { path: 'technician/pending', element: <TechnicianPendingTasks /> },
      { path: 'technician/assigned', element: <TechnicianAssignedTasks /> },
      { path: 'technician/history', element: <TechnicianHistory /> },
    ],
  },
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/products', element: <ProductListPage /> },
      { path: '/products/:id', element: <ProductDetailPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/checkout/vnpay-return', element: <VnPayReturnPage /> },
      {
        path: '/account',
        element: <AccountLayout />,
        children: [
          { index: true, element: <ProfilePage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'orders', element: <CustomerOrdersPage /> },
          { path: 'pc-builds', element: <MyPcBuilds /> },
          { path: 'addresses', element: <AddressesPage /> },
        ]
      },
      { path: '/login', element: <LoginPage /> },
      { path: '/build-pc', element: <PCBuilderPage /> },
    ],
  },
])

export const AppRoutes: React.FC = () => {
  return (
    <ShopProvider>
      <RouterProvider router={router} />
    </ShopProvider>
  )
}


