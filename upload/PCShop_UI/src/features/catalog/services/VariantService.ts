import { BaseService } from '@/shared/services/BaseService';
import { type ApiResponse, type PaginationResponse } from '@/shared/types/api.types';
import { type ProductDTO, type ImageDTO } from '@/shared/types';

export interface VariantDTO {
  id: string;
  name: string; // e.g. "RAM", "Color"
}

export interface VariantOptionDTO {
  id: string;
  variantId: string;
  value: string; // e.g. "8GB", "Red"
  isChose?: boolean;
}

export interface ProductVariantOptionDTO {
  id: string;
  productVariantId: string;
  variantOptionId: string;
  variantOption?: VariantOptionDTO;
}

export interface ProductVariantDetailDTO {
  id: string;
  variantId: string;
  name: string;
  sku: string;
  thumbnailUrl?: string; // Legacy
  thumbnail?: ImageDTO;
  images?: ImageDTO[];
  barcode?: string;
  price: number;
  compareAtPrice?: number;
  stockQty: number;
  options: VariantOptionDTO[];
  productVariantOptions?: ProductVariantOptionDTO[];
  product?: ProductDTO; // Optional populated product
  isActive: boolean;
}

export interface ProductVariantFilterRequest {
  productIds?: string[];
  brandIds?: string[];
  variantOptionIds?: string[];
  isActive?: boolean;
}

export interface ProductItemDTO {
  id: string;
  productVariantId: string;
  productVariantName: string;
  serialNumber: string;
  status: 'IN_STOCK' | 'SOLD' | 'WARRANTY';
  orderId: string | null;
  purchaseOrderId: string | null;
  createdAt: string;
  updatedAt: string;
}

// Re-using the PaginationResponse interface for lists with pagination
export type ProductVariantListResponse = PaginationResponse<ProductVariantDetailDTO>;
export type ProductItemListResponse = PaginationResponse<ProductItemDTO>;

class VariantService extends BaseService {
  constructor() {
    super('/api/v1');
  }

  // --- Product Variants ---
  async getProductVariants(): Promise<ApiResponse<ProductVariantListResponse>> {
    return this.get<ProductVariantListResponse>('/product-variants');
  }

  async getAdminProductVariants(params?: { search?: string; isActive?: boolean; productId?: string; page?: number; size?: number; sort?: string }): Promise<ApiResponse<ProductVariantListResponse>> {
    const response = await this.get<PaginationResponse<Record<string, unknown>>>('/product-variants/admin', { params });
    console.log("Response từ getAdminProductVariants:", response);

    if (response.success && response.data && Array.isArray(response.data.content)) {
      response.data.content = response.data.content.map((item: Record<string, unknown>) => {
        const v = (item.variant as Record<string, unknown>) ? (item.variant as Record<string, unknown>) : item;
        return {
          ...v,
          productVariantId: v.id, // Ensure both ID variants are populated
          productId: v.productId,
          stockQuantity: v.stockQty ?? v.stockQuantity ?? 0,
          options: item.options || v.options || [],
        };
      });
    }

    return response as unknown as ApiResponse<ProductVariantListResponse>;
  }

  async getProductVariantDetails(id: string): Promise<ApiResponse<ProductVariantDetailDTO>> {
    return this.get<ProductVariantDetailDTO>(`/product-variants/${id}`);
  }

  async filterProductVariants(filter: ProductVariantFilterRequest): Promise<ApiResponse<ProductVariantListResponse>> {
    return this.post<ProductVariantListResponse>('/product-variants/filter', filter);
  }

  async createProductVariant(data: Partial<ProductVariantDetailDTO>): Promise<ApiResponse<ProductVariantDetailDTO>> {
    return this.post<ProductVariantDetailDTO>('/product-variants', data);
  }

  async updateProductVariant(id: string, data: Partial<ProductVariantDetailDTO>): Promise<ApiResponse<ProductVariantDetailDTO>> {
    return this.put<ProductVariantDetailDTO>(`/product-variants/${id}`, data);
  }

  async assignVariantOptions(id: string, variantOptionIds: string[]): Promise<ApiResponse<ProductVariantOptionDTO[]>> {
    return this.post<ProductVariantOptionDTO[]>(`/product-variants/${id}/variant-options`, variantOptionIds);
  }

  async addVariantItems(id: string, serialNumbers: string[]): Promise<ApiResponse<void>> {
    return this.post<void>(`/product-variants/${id}/items`, serialNumbers);
  }

  async toggleProductVariantStatus(id: string, isActive: boolean): Promise<ApiResponse<ProductVariantDetailDTO>> {
    // Note: PATCH is technically needed based on doc, so we'll add a patch method dynamically or fallback to PUT if our API client doesn't explicitly expose patch yet.
    // The BaseService class doesn't have patch, let's just use the axios client directly
    const res = await this.client.patch<ApiResponse<ProductVariantDetailDTO>>(`${this.basePath}/product-variants/${id}/status`, { isActive });
    return res.data;
  }

  async deleteProductVariant(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/product-variants/${id}`);
  }

  // --- Product Items ---
  async getProductItems(params?: { search?: string; status?: string; page?: number; size?: number }): Promise<ApiResponse<ProductItemListResponse>> {
    return this.get<ProductItemListResponse>('/product-items', { params });
  }

  // --- Variants (Attributes) ---
  async getAllVariants(): Promise<ApiResponse<VariantDTO[]>> {
    return this.get<VariantDTO[]>('/variants');
  }

  async getAdminVariants(params?: { search?: string; page?: number; size?: number; sort?: string }): Promise<ApiResponse<PaginationResponse<VariantDTO>>> {
    return this.get<PaginationResponse<VariantDTO>>('/variants/admin', { params });
  }

  async createVariant(name: string): Promise<ApiResponse<VariantDTO>> {
    return this.post<VariantDTO>('/variants', { name });
  }

  async updateVariant(id: string, name: string): Promise<ApiResponse<VariantDTO>> {
    return this.put<VariantDTO>(`/variants/${id}`, { name });
  }

  async deleteVariant(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/variants/${id}`);
  }

  // --- Variant Options (Values) ---
  async getVariantOptions(variantId: string, productVariantId?: string): Promise<ApiResponse<VariantOptionDTO[]>> {
    const query = productVariantId ? `?variantId=${variantId}&productVariantId=${productVariantId}` : `?variantId=${variantId}`;
    return this.get<VariantOptionDTO[]>(`/variant-options${query}`);
  }

  async getAdminVariantOptions(params?: { search?: string; variantId?: string; page?: number; size?: number; sort?: string }): Promise<ApiResponse<PaginationResponse<VariantOptionDTO>>> {
    return this.get<PaginationResponse<VariantOptionDTO>>('/variant-options/admin', { params });
  }

  async createVariantOption(variantId: string, value: string): Promise<ApiResponse<VariantOptionDTO>> {
    return this.post<VariantOptionDTO>('/variant-options', { variantId, value });
  }

  async updateVariantOption(id: string, value: string): Promise<ApiResponse<VariantOptionDTO>> {
    return this.put<VariantOptionDTO>(`/variant-options/${id}`, { value });
  }

  async deleteVariantOption(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/variant-options/${id}`);
  }

  // --- Product Variant Options (Mapping) ---
  async getAllProductVariantOptions(): Promise<ApiResponse<ProductVariantOptionDTO[]>> {
    return this.get<ProductVariantOptionDTO[]>('/product-variant-options');
  }

  async getAdminProductVariantOptions(params?: { productVariantId?: string; variantOptionId?: string; page?: number; size?: number; sort?: string }): Promise<ApiResponse<PaginationResponse<ProductVariantOptionDTO>>> {
    return this.get<PaginationResponse<ProductVariantOptionDTO>>('/product-variant-options/admin', { params });
  }

  async createProductVariantOption(data: Partial<ProductVariantOptionDTO>): Promise<ApiResponse<ProductVariantOptionDTO>> {
    return this.post<ProductVariantOptionDTO>('/product-variant-options', data);
  }

  async updateProductVariantOption(id: string, data: Partial<ProductVariantOptionDTO>): Promise<ApiResponse<ProductVariantOptionDTO>> {
    return this.put<ProductVariantOptionDTO>(`/product-variant-options/${id}`, data);
  }

  async deleteProductVariantOption(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/product-variant-options/${id}`);
  }
}

export const variantService = new VariantService();
