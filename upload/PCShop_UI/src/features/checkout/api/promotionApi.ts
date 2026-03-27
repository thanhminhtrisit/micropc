import { api } from '@/config/api';

export const promotionApi = {
  getPromotions: () => api.get("/api/v1/promotions"),
  getPromotionById: (id: string | number) => api.get(`/api/v1/promotions/${id}`),
  createPromotion: (data: unknown) => api.post("/api/v1/promotions", data),
  updatePromotion: (id: string | number, data: unknown) => api.put(`/api/v1/promotions/${id}`, data),
  deletePromotion: (id: string | number) => api.delete(`/api/v1/promotions/${id}`),
};
