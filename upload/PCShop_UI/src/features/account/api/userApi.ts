import { api } from '@/config/api';

export const userApi = {
  getMe: () => api.get("/api/v1/users/me"),
  updateMe: (data: unknown) => api.put("/api/v1/users/me", data),
  completeProfile: (data: unknown) => api.post("/api/v1/users/me/complete", data),
  getCompletionStatus: () => api.get("/api/v1/users/me/completion-status"),
  uploadAvatar: (formData: FormData) => api.post("/api/v1/users/me/avatar", formData, true),
  deleteAvatar: () => api.delete("/api/v1/users/me/avatar"),
  addAddress: (data: unknown) => api.post("/api/v1/users/me/addresses", data),
  updateAddress: (index: number, data: unknown) => api.put(`/api/v1/users/me/addresses/${index}`, data),
  deleteAddress: (index: number) => api.delete(`/api/v1/users/me/addresses/${index}`),
  setDefaultAddress: (index: number) => api.patch(`/api/v1/users/me/addresses/${index}/default`),
  getLoyaltyPoints: () => api.get("/api/v1/users/me/loyalty-points"),
};
