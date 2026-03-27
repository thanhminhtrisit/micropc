export interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviews: number;
  specs?: string[];
  discountLabel?: string;
  badge?: string; /* Add badge string array for home page */
  gift?: string;
  isHot?: boolean;
  description?: string; // For backward compatibility with ProductService
  warrantyPolicy?: string;
}

export interface Category {
  id: string;
  name?: string;
  slug?: string;
  isActive?: boolean;
  itemsCount?: number;
  icon?: string;
  label?: string;
}

export interface ProductStockStats {
  total: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
}
