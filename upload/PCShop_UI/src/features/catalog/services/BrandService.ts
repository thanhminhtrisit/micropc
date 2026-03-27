import { BaseService } from '@/shared/services/BaseService';
import { type ApiResponse, type PaginationResponse } from '@/shared/types/api.types';
export interface BrandDTO {
  id: string;
  name: string;
  slug: string;
}

class BrandService extends BaseService {
  constructor() {
    super('/api/v1/brands');
  }

  async getAllBrands(): Promise<ApiResponse<BrandDTO[]>> {
    return this.get<BrandDTO[]>('');
  }

  async getAdminBrands(params?: { search?: string; page?: number; size?: number; sort?: string }): Promise<ApiResponse<PaginationResponse<BrandDTO>>> {
    return this.get<PaginationResponse<BrandDTO>>('/admin', { params });
  }

  async getBrandById(id: string): Promise<ApiResponse<BrandDTO>> {
    return this.get<BrandDTO>(`/${id}`);
  }

  async getBrandBySlug(slug: string): Promise<ApiResponse<BrandDTO>> {
    return this.get<BrandDTO>(`/slug/${slug}`);
  }

  async createBrand(name: string): Promise<ApiResponse<BrandDTO>> {
    return this.post<BrandDTO>('', { name });
  }

  async updateBrand(id: string, data: BrandDTO): Promise<ApiResponse<BrandDTO>> {
    return this.put<BrandDTO>(`/${id}`, data);
  }

  async deleteBrand(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/${id}`);
  }
}

export const brandService = new BrandService();
