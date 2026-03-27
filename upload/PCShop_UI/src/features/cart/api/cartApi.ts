import { api } from '@/config/api';

export const cartApi = {
  getMyCart: () => api.get("/api/v1/carts/me"),
  getCarts: () => api.get("/api/v1/carts"),
  getCartById: (id: string | number) => api.get(`/api/v1/carts/${id}`),
  createCart: (data: unknown) => api.post("/api/v1/carts", data),
  updateCart: (id: string | number, data: unknown) => api.put(`/api/v1/carts/${id}`, data),
  deleteCart: (id: string | number) => api.delete(`/api/v1/carts/${id}`),
  addOrderToCart: (cartId: string | number, orderId: string | number) => api.patch(`/api/v1/carts/${cartId}/orders/${orderId}`),
  removeOrderFromCart: (cartId: string | number, orderId: string | number) => api.delete(`/api/v1/carts/${cartId}/orders/${orderId}`),
  updateCartItemInCart: (cartId: string | number, cartItemId: string | number) => api.patch(`/api/v1/carts/${cartId}/items/${cartItemId}`),
  removeCartItemFromCart: (cartId: string | number, cartItemId: string | number) => api.delete(`/api/v1/carts/${cartId}/items/${cartItemId}`),
};

export const cartItemApi = {
  getCartItems: () => api.get("/api/v1/cart-items"),
  getCartItemById: (id: string | number) => api.get(`/api/v1/cart-items/${id}`),
  getCartItemsByCartId: (cartId: string | number) => api.get(`/api/v1/cart-items/cart/${cartId}`),
  addCartItem: (data: unknown) => api.post("/api/v1/cart-items", data),
  updateCartItem: (id: string | number, data: unknown) => api.put(`/api/v1/cart-items/${id}`, data),
  removeCartItem: (id: string | number) => api.delete(`/api/v1/cart-items/${id}`),
};
