import { api } from '@/config/api';

export const adminApi = {
  getUsers: (page = 0, size = 20) => api.get(`/api/v1/admin/users?page=${page}&size=${size}`),
  searchUsers: (keyword: string, status?: string) => {
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (status) params.set("status", status);
    return api.get(`/api/v1/admin/users/search?${params.toString()}`);
  },
  createUser: (data: unknown) => api.post("/api/v1/admin/users", data),
  deleteUser: (id: string) => api.delete(`/api/v1/admin/users/${id}`),
};
