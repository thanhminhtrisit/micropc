// ─── Storefront types (used by existing catalog / home / cart pages) ─
export interface Product {
  id: string;           // variantId + index (unique key for list)
  productId?: string;   // Actual product ID for detail page navigation
  name: string;         // productName + " - " + sku combined display name
  slug?: string;
  sku?: string;         // original SKU code
  price: number;
  originalPrice?: number; // compareAtPrice
  thumbnailUrl: string;
  thumbnail?: ImageDTO;
  description?: string;
  isActive: boolean;
  stockQty?: number;
  warrantyPolicy?: string;
}

export interface Feature {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export interface Category {
  id: string;
  name?: string;
  label?: string;
  icon?: string;
  count?: number;
}

export interface ImageDTO {
  url: string;
  publicId?: string;
}

// ─── API Response Wrapper ───────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ─── Product (Backend DTO) ──────────────────────────────────────────
export interface ProductDTO {
  id?: string;
  categoryId?: string;
  brandId?: string;
  parentId?: string;
  name: string;
  slug?: string;
  description?: string;
  thumbnailUrl?: string; // Legacy/mapped
  thumbnail?: ImageDTO;
  isActive?: boolean | string;
  images?: ImageDTO[];
}

export interface ProductCreateDTO {
  name: string;
  categoryId: string;
  brandId: string;
  description: string;
  thumbnail?: ImageDTO;
  isActive: boolean;
  images?: ImageDTO[];
}

export interface ProductUpdateDTO {
  name?: string;
  categoryId?: string;
  brandId?: string;
  description?: string;
  thumbnail?: ImageDTO;
  isActive?: boolean | string;
  images?: ImageDTO[];
}

// ─── Brand ──────────────────────────────────────────────────────────
export interface BrandDTO {
  id?: string;
  name: string;
  slug?: string;
}

// ─── Category ───────────────────────────────────────────────────────
export interface CategoryDTO {
  id?: string;
  name: string;
  slug?: string;
  parentId?: string;
  isActive?: boolean;
}

// ─── Variant (type: Color, RAM, CPU …) ──────────────────────────────
export interface Variant {
  id?: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

// ─── Variant Option (value: 8 GB, 16 GB, Red …) ────────────────────
export interface VariantOption {
  id?: string;
  variantId: string;
  value: string;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

// ─── Product Variant (specific SKU with price/stock) ────────────────
export interface ProductVariant {
  id?: string;
  productId: string;
  sku: string;
  barcode?: string;
  price: number;
  compareAtPrice?: number;
  stockQty: number;
  isActive?: boolean;
  active?: boolean; // backend uses `isActive` field name via boolean primitive
  createdAt?: string;
  updatedAt?: string;
}

// ─── Product Variant Option (mapping variant ↔ option) ──────────────
export interface ProductVariantOption {
  id?: string;
  productVariantId: string;
  variantOptionId: string;
}

// ─── Warranty Policy (template) ─────────────────────────────────────
export interface WarrantyPolicy {
  id?: string;
  name: string;
  durationMonths: number;
  terms?: string;
  provider?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ─── Product Warranty Policy (mapping variant ↔ warranty) ───────────
export type WarrantyStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface ProductWarrantyPolicy {
  id?: string;
  productVariantId: string;
  warrantyPolicyId: string;
  isDefault?: boolean;
  status?: WarrantyStatus;
  extraPrice?: number;
  createdAt?: string;
  updatedAt?: string;
}

// ─── Warranty Registration ──────────────────────────────────────────
export interface WarrantyRegistration {
  id?: string;
  customerPhone: string;
  serialNumber?: string;
  productVariantId: string;
  warrantyPolicyId: string;
  activationDate?: string;
  expirationDate?: string;
  status?: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
}

// ─── Inventory & Order Fulfillment ─────────────────────────────────
export interface InventoryIntakeDTO {
  productName: string;
  productSlug?: string;
  categoryId: string;
  brandId: string;
  description: string;
  thumbnail?: ImageDTO;
  images?: ImageDTO[];
  isActive: boolean;
  sku: string;
  barcode?: string;
  price: number;
  stockQty: number;
  serialNumbers: string[];
}

export interface OrderFulfillmentDTO {
  orderId: string;
  serialNumbers: string[];
}

export interface ProductStockStats {
  total: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
}
