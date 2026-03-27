import React from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '@/shared/types'

interface CatalogItemProps {
  product: Product
}

const formatVND = (price?: number) =>
  (price || 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })

const discountPercent = (original: number, current: number) =>
  Math.round((1 - current / original) * 100)

export const CatalogItem: React.FC<CatalogItemProps> = ({ product }) => {
  console.log(product)
  const detailUrl = `/products/${product.id}`
  const hasDiscount = !!product.originalPrice && product.originalPrice > product.price
  const discount = hasDiscount ? discountPercent(product.originalPrice!, product.price) : 0

  return (
    <div className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">

      {/* Image */}
      <Link to={detailUrl} className="block relative overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
        {hasDiscount && (
          <span className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
        {!product.isActive && (
          <span className="absolute top-2 right-2 z-10 bg-slate-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            Ngừng bán
          </span>
        )}
        <div className="aspect-[4/3] flex items-center justify-center p-4">
          {(product.thumbnail?.url || product.thumbnailUrl) ? (
            <img
              src={product.thumbnail?.url || product.thumbnailUrl}
              alt={product.name}
              className="w-full h-full object-contain group-hover:scale-108 transition-transform duration-500"
              onError={(e) => {
                const t = e.currentTarget
                t.onerror = null
                t.src = 'https://placehold.co/400x300/f1f5f9/94a3b8?text=No+Image'
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-slate-300 dark:text-slate-600 py-8">
              <span className="material-symbols-outlined text-5xl">image_not_supported</span>
              <span className="text-xs">Không có ảnh</span>
            </div>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-3">

        {/* Name */}
        <Link to={detailUrl}>
          <h3 className="text-sm font-semibold leading-snug line-clamp-2 text-slate-800 dark:text-white hover:text-primary dark:hover:text-primary transition-colors min-h-[40px]">
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div className="flex flex-col gap-0.5 mt-auto">
          <span className="text-primary dark:text-blue-400 font-extrabold text-base tracking-tight">
            {formatVND(product.price || 0)}
          </span>
          {hasDiscount && (
            <span className="text-slate-400 text-xs line-through">
              {formatVND(product.originalPrice!)}
            </span>
          )}
        </div>

        {/* Warranty */}
        {product.warrantyPolicy && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-tight">
            <span className="material-symbols-outlined text-[14px] text-green-500">verified</span>
            {product.warrantyPolicy}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 gap-2">
          <Link
            to={detailUrl}
            className="text-xs font-semibold text-primary dark:text-blue-400 hover:underline"
          >
            Xem chi tiết →
          </Link>

          <button
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 dark:bg-primary/20 text-primary dark:text-blue-400 hover:bg-primary hover:text-white dark:hover:bg-primary dark:hover:text-white transition-all text-xs font-bold"
          >
            <span className="material-symbols-outlined text-base">add_shopping_cart</span>
            Thêm
          </button>
        </div>
      </div>
    </div>
  )
}
