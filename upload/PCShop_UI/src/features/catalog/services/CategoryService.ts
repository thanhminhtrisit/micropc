import { BaseService } from '@/shared/services/BaseService';
import { type ApiResponse, type PaginationResponse } from '@/shared/types/api.types';
export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  isActive: boolean;
}

class CategoryService extends BaseService {
  constructor() {
    super('/api/v1/categories');
  }

  async getAllCategories(): Promise<ApiResponse<CategoryDTO[]>> {
    return this.get<CategoryDTO[]>('');
  }

  async getAdminCategories(params?: { search?: string; isActive?: boolean; parentId?: string; page?: number; size?: number; sort?: string }): Promise<ApiResponse<PaginationResponse<CategoryDTO>>> {
    return this.get<PaginationResponse<CategoryDTO>>('/admin', { params });
  }

  async getCategoryById(id: string): Promise<ApiResponse<CategoryDTO>> {
    return this.get<CategoryDTO>(`/${id}`);
  }

  async getCategoryBySlug(slug: string): Promise<ApiResponse<CategoryDTO>> {
    return this.get<CategoryDTO>(`/slug/${slug}`);
  }

  async getSubCategories(parentId: string): Promise<ApiResponse<CategoryDTO[]>> {
    return this.get<CategoryDTO[]>(`/parent/${parentId}`);
  }

  async getRootCategories(): Promise<ApiResponse<CategoryDTO[]>> {
    return this.get<CategoryDTO[]>('/root');
  }

  async createCategory(data: Partial<CategoryDTO>): Promise<ApiResponse<CategoryDTO>> {
    return this.post<CategoryDTO>('', data);
  }

  async updateCategory(id: string, data: Partial<CategoryDTO>): Promise<ApiResponse<CategoryDTO>> {
    return this.put<CategoryDTO>(`/${id}`, data);
  }

  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/${id}`);
  }
}

export const categoryService = new CategoryService();
