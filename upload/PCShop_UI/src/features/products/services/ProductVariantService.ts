import { BaseService } from '../../../shared/services/BaseService';
import type { ProductVariantDetailData } from '../types/variant.types';

class ProductVariantService extends BaseService {
  constructor() {
    // Note: The base path is /api/v1/product-variants
    // Our apiClient might already have a base path like /api or /api/v1 
    // depending on the .env or apiClient.ts setup.
    // Based on the request path: /api/v1/product-variants/{id}
    super('/api/v1/product-variants');
  }

  /**
   * Get detail for a specific product variant including all options grouped by variant type.
   * @param id The product variant ID
   * @returns ApiResponse with ProductVariantDetailData
   */
  async getVariantDetail(id: string) {
    return this.get<ProductVariantDetailData>(`/${id}`);
  }
}

export const productVariantService = new ProductVariantService();
