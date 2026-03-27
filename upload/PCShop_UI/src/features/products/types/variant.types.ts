import { type ImageDTO } from '@/shared/types';

export interface Brand {
  id: string;
  name: string;
  slug: string;
}

export interface Variant {
  id: string;
  name: string;
  description?: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  price: number;
  stockQty: number;
  isActive: boolean;
  compareAtPrice?: number;
  barcode?: string;
  warrantyPolicy?: string; // Added warrantyPolicy here as per the snippet's context
}

export interface VariantOption {
  id: string;
  variantId: string;
  value: string;
}

export interface ProductVariantDetailData {
  variantId: string;
  productId: string;
  name: string;
  productName: string;
  sku: string;
  barcode?: string;
  price: number;
  compareAtPrice?: number;
  stockQty: number;
  isActive: boolean;
  thumbnailUrl: string | null;
  thumbnail?: ImageDTO;
  images: ImageDTO[] | null;
  description?: string;
  brandName?: string;
  warrantyPolicy?: string;
  createdAt?: string;
  updatedAt?: string;
  optionsByVariant: Record<string, VariantOption[]>;
  optionCounts: Record<string, number>;
}

/**
 * Flat DTO returned by GET /api/v1/product-variants
 * Corresponds to backend ProductListDTO
 */
export interface ProductVariantListItemDTO {
  variantId: string;        // ID unique của variant (dùng làm key)
  productId: string;        // ID sản phẩm (dùng để điều hướng detail)
  name: string;             // productName + " - " + sku (hoặc chỉ sku nếu product chưa có tên)
  productName: string;
  sku: string;
  barcode?: string;
  price: number;
  compareAtPrice?: number;
  stockQty: number;
  isActive: boolean;
  thumbnailUrl: string | null;
  thumbnail?: ImageDTO;
  images: ImageDTO[] | null;
  warrantyPolicy?: string;
  createdAt?: string;
  updatedAt?: string;
}
