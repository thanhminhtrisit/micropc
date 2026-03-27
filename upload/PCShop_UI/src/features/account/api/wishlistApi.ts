import { api } from '@/config/api';

export const wishlistApi = {
  getAll: () => api.get("/api/v1/users/me/wishlist"),
  add: (productId: string) => api.post("/api/v1/users/me/wishlist", { productId }),
  remove: (productId: string) => api.delete(`/api/v1/users/me/wishlist/${productId}`),
  check: (productId: string) => api.get(`/api/v1/users/me/wishlist/check/${productId}`),
};
