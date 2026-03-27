import { BaseService } from '../../../shared/services';
import type { ApiResponse, PaginationResponse } from '../../../shared/types/api.types';
import type {
  Brand,
  Variant,
  VariantOption,
  ProductVariantListItemDTO
} from '../../products/types/variant.types';

export interface ProductVariantSearchParams {
  productIds?: string[];
  brandIds?: string[];
  variantOptionIds?: string[];
  isActive?: boolean;
  name?: string;
  brand?: string;
  model?: string;
  category?: string;
  page?: number;
  size?: number;
  sort?: string[];
}

class CatalogService extends BaseService {
  constructor() {
    super('/api/v1');
  }

  async getBrands(): Promise<ApiResponse<Brand[]>> {
    return this.get<Brand[]>('/brands');
  }

  async getVariants(): Promise<ApiResponse<Variant[]>> {
    return this.get<Variant[]>('/variants');
  }

  async getVariantOptions(variantId?: string): Promise<ApiResponse<VariantOption[]>> {
    const params = variantId ? { variantId } : undefined;
    return this.get<VariantOption[]>('/variant-options', { params });
  }

  async searchProductVariants(params: ProductVariantSearchParams): Promise<ApiResponse<PaginationResponse<ProductVariantListItemDTO>>> {
    return this.get<PaginationResponse<ProductVariantListItemDTO>>('/product-variants', { params });
  }
}

export const catalogService = new CatalogService();
