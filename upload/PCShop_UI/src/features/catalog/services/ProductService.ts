import { BaseService } from '@/shared/services/BaseService';
import type { InventoryIntakeDTO, OrderFulfillmentDTO, ProductDTO, ProductStockStats, ImageDTO } from '@/shared/types';
import { type ApiResponse, type PaginationResponse } from '@/shared/types/api.types';
import type { ProductDashboardStatsResponse } from '@/shared/types/DashboardType';


class ProductService extends BaseService {
  constructor() {
    super('/api/v1/products');
  }

  async getStockStats(): Promise<ApiResponse<ProductStockStats>> {
    return this.get<ProductStockStats>('/stats');
  }

  async getAllProducts(): Promise<ApiResponse<ProductDTO[]>> {
    return this.get<ProductDTO[]>('');
  }

  async getAdminProducts(params?: { search?: string; isActive?: boolean; categoryId?: string; brandId?: string; page?: number; size?: number; sort?: string }): Promise<ApiResponse<PaginationResponse<ProductDTO>>> {
    return this.get<PaginationResponse<ProductDTO>>('/admin', { params });
  }

  async getDashboardStats(): Promise<ApiResponse<ProductDashboardStatsResponse>> {
    return this.get<ProductDashboardStatsResponse>('/admin/dashboard/stats');
  }

  async getProductById(id: string): Promise<ApiResponse<ProductDTO>> {
    return this.get<ProductDTO>(`/${id}`);
  }

  async getProductBySlug(slug: string): Promise<ApiResponse<ProductDTO>> {
    return this.get<ProductDTO>(`/slug/${slug}`);
  }

  async getProductsByCategory(categoryId: string): Promise<ApiResponse<ProductDTO[]>> {
    return this.get<ProductDTO[]>(`/category/${categoryId}`);
  }

  async getProductsByBrand(brandId: string): Promise<ApiResponse<ProductDTO[]>> {
    return this.get<ProductDTO[]>(`/brand/${brandId}`);
  }

  async getActiveProducts(): Promise<ApiResponse<ProductDTO[]>> {
    return this.get<ProductDTO[]>('/active');
  }

  async createProduct(data: Partial<ProductDTO>): Promise<ApiResponse<ProductDTO>> {
    return this.post<ProductDTO>('', data);
  }

  async updateProduct(id: string, data: Partial<ProductDTO>): Promise<ApiResponse<ProductDTO>> {
    return this.put<ProductDTO>(`/${id}`, data);
  }

  async deleteProduct(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/${id}`);
  }

  async importInventory(data: InventoryIntakeDTO): Promise<ApiResponse<void>> {
    return this.post<void>('/inventory-intake', data);
  }

  async fulfillOrder(data: OrderFulfillmentDTO): Promise<ApiResponse<void>> {
    return this.post<void>('/fulfill-order', data);
  }

  async returnOrder(data: { orderId?: string; serialNumbers: string[] }): Promise<ApiResponse<void>> {
    return this.post<void>('/return-order', data);
  }

  async uploadImage(file: File, folder: string = 'products'): Promise<ApiResponse<ImageDTO>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return this.post<ImageDTO>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
}

export const productService = new ProductService();
