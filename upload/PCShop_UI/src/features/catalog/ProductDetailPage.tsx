import React from 'react'
import { useParams } from 'react-router-dom'
import { ProductDetailGallery } from './ProductDetailGallery'
import { ProductDetailInfo } from './ProductDetailInfo'
import { ProductSpecsSidebar } from './ProductSpecsSidebar'
import { Advantages } from './Advantages'
import { useProductVariant } from '../products/hooks/useProductVariant'
import type { Product } from '../../shared/types/product.types'

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, error, refetch } = useProductVariant(id)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-red-500 mb-4">Error</h2>
        <p className="text-slate-600 dark:text-slate-400">
          {(error as Error)?.message || 'Product not found'}
        </p>
        <button
          onClick={() => refetch()}
          className="mt-6 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  // Map dynamic data to the structure expected by components
  const productInfo: Product = {
    id: data.variantId || '',
    title: data.productName || data.name || data.sku || 'Unknown Product',
    price: data.price || 0,
    image: data.thumbnail?.url || data.thumbnailUrl || (data.images && data.images[0]?.url) || '',
    rating: 0,
    reviews: 0,
    specs: [],
    description: data.sku || '',
    originalPrice: data.compareAtPrice,
    badge: data.brandName, // Use brandName for the brand label
    warrantyPolicy: data.warrantyPolicy,
  }

  const images = (data.images && data.images.length > 0)
    ? data.images.map(img => img.url)
    : [data.thumbnail?.url || data.thumbnailUrl || 'https://via.placeholder.com/600x600?text=No+Image'];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
      <nav className="flex items-center flex-wrap gap-2 text-xs md:text-sm text-slate-400 dark:text-slate-500 mb-8 overflow-hidden whitespace-nowrap">
        <a className="hover:text-primary flex items-center gap-1" href="/">
          <span className="material-symbols-outlined text-base">home</span>
          Trang chủ
        </a>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <a className="hover:text-primary" href="/catalog">Sản phẩm</a>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <span className="text-slate-600 dark:text-slate-300 font-medium truncate max-w-[200px] md:max-w-none">
          {data.productName || data.name || 'Chi tiết sản phẩm'}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <div className="lg:col-span-7 space-y-4">
          <ProductDetailGallery images={images} />
        </div>
        <div className="lg:col-span-5 flex flex-col gap-6">
          <ProductDetailInfo product={productInfo} optionsByVariant={data.optionsByVariant} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-12">
          {/* Detailed Specifications Section */}
          <section className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
              <span className="size-2 bg-primary rounded-full"></span>
              Thông số kỹ thuật chi tiết
            </h2>
            <div className="grid gap-0 divide-y divide-slate-100 dark:divide-slate-800">
              {Object.entries(data.optionsByVariant || {}).map(([type, options]) => (
                <div key={type} className="grid grid-cols-1 sm:grid-cols-3 py-4 items-center group">
                  <span className="text-slate-500 font-medium capitalize">{type}</span>
                  <span className="sm:col-span-2 font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                    {options.map(o => o.value).join(', ')}
                  </span>
                </div>
              ))}
              {(!data.optionsByVariant || Object.keys(data.optionsByVariant).length === 0) && (
                <p className="text-slate-400 italic py-4">Đang cập nhật thông số kỹ thuật...</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span className="size-2 bg-primary rounded-full"></span>
              Mô tả chi tiết
            </h2>
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <p className="text-slate-600 dark:text-slate-400">
                {data.productName || data.name} - Một sản phẩm chất lượng cao đang được phân phối chính hãng tại hệ thống của chúng tôi. Với thiết kế hiện đại và hiệu năng mạnh mẽ, đây là lựa chọn tối ưu cho công việc và giải trí.
              </p>
            </div>
          </section>
        </div>

        <div className="lg:col-span-4 sticky top-24">
          <ProductSpecsSidebar optionsByVariant={data.optionsByVariant} optionCounts={data.optionCounts} />
          <Advantages />
        </div>
      </div>
    </div>
  )
}
