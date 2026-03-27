import { useQuery } from '@tanstack/react-query';
import { productVariantService } from '../services/ProductVariantService';

export const useProductVariant = (id?: string) => {
  return useQuery({
    queryKey: ['product-variant', id],
    queryFn: () => {
      if (!id) throw new Error('Variant ID is required');
      return productVariantService.getVariantDetail(id);
    },
    enabled: !!id,
    select: (response) => {
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch product details');
      }
      return response.data;
    },
  });
};
