import { api } from '@/config/api'

export const orderApi = {
  getOrders: () => api.get('/api/v1/orders'),
  getMyOrders: () => api.get('/api/v1/orders/me'),
  getMyOrderHistory: (params?: {
    page?: number
    size?: number
    status?: string
    from?: string
    to?: string
  }) => {
    const query = new URLSearchParams()
    if (params) {
      if (params.page !== undefined)
        query.append('page', params.page.toString())
      if (params.size !== undefined)
        query.append('size', params.size.toString())
      if (params.status && params.status !== 'Tất Cả')
        query.append('status', params.status)
      if (params.from) query.append('from', params.from)
      if (params.to) query.append('to', params.to)
    }
    const queryString = query.toString() ? `?${query.toString()}` : ''
    return api.get(`/api/v1/orders/me/history${queryString}`)
  },
  getOrderById: (id: string | number) => api.get(`/api/v1/orders/${id}`),
  createOrder: (data: unknown) => api.post('/api/v1/orders', data),
  checkout: (data: unknown) => api.post('/api/v1/orders/checkout', data),
  updateOrder: (id: string | number, data: unknown) =>
    api.put(`/api/v1/orders/${id}`, data),
  updateOrderStatus: (id: string | number, status: string) =>
    api.patch(`/api/v1/orders/${id}/status`, { status }),
  completeOrder: (id: string | number) =>
    api.patch(`/api/v1/orders/${id}/complete`),
  deleteOrder: (id: string | number) => api.delete(`/api/v1/orders/${id}`),
  addPromotionToOrder: (
    orderId: string | number,
    promotionId: string | number
  ) => api.patch(`/api/v1/orders/${orderId}/promotion/${promotionId}`),
  removePromotionFromOrder: (orderId: string | number) =>
    api.delete(`/api/v1/orders/${orderId}/promotion`),
  updateOrderItemInOrder: (
    orderId: string | number,
    orderItemId: string | number
  ) => api.patch(`/api/v1/orders/${orderId}/items/${orderItemId}`),
  removeOrderItemFromOrder: (
    orderId: string | number,
    orderItemId: string | number
  ) => api.delete(`/api/v1/orders/${orderId}/items/${orderItemId}`),
  getAdminOrderHistory: (params?: {
    page?: number
    size?: number
    keyword?: string
    status?: string
    from?: string
    to?: string
    userId?: string
  }) => {
    const query = new URLSearchParams()
    if (params) {
      if (params.page !== undefined)
        query.append('page', params.page.toString())
      if (params.size !== undefined)
        query.append('size', params.size.toString())
      if (params.keyword) query.append('keyword', params.keyword)
      if (params.status && params.status !== 'Tất Cả')
        query.append('status', params.status)
      if (params.from) query.append('from', params.from)
      if (params.to) query.append('to', params.to)
      if (params.userId) query.append('userId', params.userId)
    }
    const queryString = query.toString() ? `?${query.toString()}` : ''
    return api.get(`/api/v1/orders/admin/history${queryString}`)
  },
  getOrderDashboardStats: () => api.get('/api/v1/orders/admin/dashboard/stats'),
  getOrderSchedules: (orderId: string | number) =>
    api.get(`/api/v1/orders/${orderId}/schedules`),
  confirmOrder: (orderId: string | number) =>
    api.put(`/api/v1/orders/${orderId}/confirm`),
  cancelOrder: (orderId: string | number) =>
    api.put(`/api/v1/orders/${orderId}/cancel`),
}

export const orderItemApi = {
  getOrderItems: () => api.get('/api/v1/order-items'),
  getOrderItemById: (id: string | number) =>
    api.get(`/api/v1/order-items/${id}`),
  getOrderItemsByOrderId: (orderId: string | number) =>
    api.get(`/api/v1/order-items/order/${orderId}`),
  addOrderItem: (data: unknown) => api.post('/api/v1/order-items', data),
  updateOrderItem: (id: string | number, data: unknown) =>
    api.put(`/api/v1/order-items/${id}`, data),
  removeOrderItem: (id: string | number) =>
    api.delete(`/api/v1/order-items/${id}`),
}
