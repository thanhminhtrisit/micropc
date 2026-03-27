import { useQuery } from '@tanstack/react-query';
import { catalogService } from '../services/CatalogService';

export const useBrands = () => {
  return useQuery({
    queryKey: ['brands'],
    queryFn: async () => {
      const response = await catalogService.getBrands();
      if (!response.success) throw new Error(response.message || 'Failed to fetch brands');
      return response.data;
    },
  });
};

export const useVariants = () => {
  return useQuery({
    queryKey: ['variants'],
    queryFn: async () => {
      const response = await catalogService.getVariants();
      if (!response.success) throw new Error(response.message || 'Failed to fetch variants');
      return response.data;
    },
  });
};

export const useVariantOptions = (variantId?: string) => {
  return useQuery({
    queryKey: ['variant-options', variantId],
    queryFn: async () => {
      const response = await catalogService.getVariantOptions(variantId);
      if (!response.success) throw new Error(response.message || 'Failed to fetch variant options');
      return response.data;
    },
  });
};
