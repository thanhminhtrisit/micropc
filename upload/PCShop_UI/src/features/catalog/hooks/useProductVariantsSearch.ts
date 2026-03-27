import { useQuery } from '@tanstack/react-query';
import { catalogService, type ProductVariantSearchParams } from '../services/CatalogService';

export const useProductVariantsSearch = (params: ProductVariantSearchParams) => {
  return useQuery({
    queryKey: ['product-variants-search', params],
    queryFn: async () => {
      const response = await catalogService.searchProductVariants(params);
      if (!response.success) throw new Error(response.message || 'Failed to search product variants');
      return response.data;
    },
    // Optional: keep previous data around whilst loading new data to avoid UI jank
    placeholderData: (previousData) => previousData,
  });
};
