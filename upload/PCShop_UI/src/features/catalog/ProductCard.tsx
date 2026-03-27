import React from 'react';
import type { Product } from '@/shared/types';

interface ProductCardProps {
  product: Product;
  featured?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, featured = false }) => {
  if (featured) {
    return (
      <div className="col-span-2 row-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex items-center gap-6 overflow-hidden group hover:shadow-lg transition-shadow">
        <div className="flex-1 space-y-4">
          <h3 className="text-2xl font-bold leading-tight text-slate-900 dark:text-white group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-slate-600 dark:text-slate-300 text-base line-clamp-3">
              {product.description}
            </p>
          )}
          <div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {(product.price || 0).toLocaleString()}đ
            </p>
            {product.originalPrice && (
              <p className="text-base font-semibold text-slate-500 dark:text-slate-400 line-through">
                {product.originalPrice.toLocaleString()}đ
              </p>
            )}
          </div>
          <button className="bg-primary text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-primary/20 hover:bg-blue-600 transition-colors">
            THÊM VÀO GIỎ
          </button>
        </div>
        <div className="flex-1 h-full flex items-center justify-center">
          <img
            src={product.thumbnail?.url || product.thumbnailUrl}
            alt={product.name}
            className="w-full h-auto object-contain group-hover:scale-110 transition-transform duration-500"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl group hover:shadow-lg transition-all">
      <div className="aspect-square bg-white rounded-lg mb-4 overflow-hidden flex items-center justify-center p-2">
        <img
          src={product.thumbnail?.url || product.thumbnailUrl}
          alt={product.name}
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform"
        />
      </div>
      <h4 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 mb-2 group-hover:text-primary transition-colors h-[40px]">
        {product.name}
      </h4>
      <p className="text-primary font-bold text-xl mb-1">{(product.price || 0).toLocaleString()}đ</p>
      {product.warrantyPolicy && (
        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
          <span className="material-symbols-outlined text-xs">verified</span>
          {product.warrantyPolicy}
        </div>
      )}
    </div>
  );
};
