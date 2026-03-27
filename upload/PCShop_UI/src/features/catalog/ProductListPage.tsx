import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiltersSidebar } from './FiltersSidebar'
import { CatalogItem } from './CatalogItem'
import { Pagination } from './Pagination'

import { useProductVariantsSearch } from './hooks/useProductVariantsSearch'
import { type Product } from '@/shared/types'

export const ProductListPage: React.FC = () => {
  const [searchParams] = useSearchParams()

  // Parse filters from URL
  const brandIds = searchParams.getAll('brandIds')
  const variantOptionIds = searchParams.getAll('variantOptionIds')
  const page = parseInt(searchParams.get('page') || '0', 10)
  const sort = searchParams.get('sort') || undefined
  const searchQuery = searchParams.get('name') || '' // Assuming 'name' is used for search

  // Fetch filtered data
  const { data, isLoading, error } = useProductVariantsSearch({
    brandIds: brandIds.length > 0 ? brandIds : undefined,
    variantOptionIds: variantOptionIds.length > 0 ? variantOptionIds : undefined,
    page,
    sort: sort ? [sort] : undefined,
    name: searchQuery || undefined,
    size: 12,
  })

  // Map flat ProductListDTO → UI Product
  const products: Product[] = (data?.content || []).map((dto) => ({
    id: `${dto.variantId}`, // combine variantId + index để tránh duplicate key
    productId: dto.productId,
    name: dto.name || dto.sku || 'Unknown Product',
    slug: '',
    price: dto.price || 0,
    originalPrice: dto.compareAtPrice,
    thumbnailUrl: dto.thumbnail?.url || dto.thumbnailUrl || 'https://placehold.co/400x300/f1f5f9/94a3b8?text=No+Image',
    isActive: dto.isActive ?? true,
    description: dto.sku,
    stockQty: dto.stockQty,
    warrantyPolicy: dto.warrantyPolicy,
  })) || []
  // Determine Title Text
  const titleText = searchQuery ? `Kết quả hiển thị: "${searchQuery}"` : "Danh sách sản phẩm"

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-10 lg:px-20 py-6">
      <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6">
        <a className="hover:text-primary dark:hover:text-primary transition-colors" href="/">Home</a>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <a className="hover:text-primary dark:hover:text-primary transition-colors" href="/products">Components</a>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-gray-900 dark:text-white font-medium">Gaming Components</span>
      </nav>

      <div className="flex gap-8 relative items-start">
        <FiltersSidebar />

        <div className="flex-1 min-w-0 pb-10">
          <div className="bg-white dark:bg-background-dark border border-gray-200 dark:border-gray-800 rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-4 sticky top-[80px] z-10 shadow-sm">
            <div className="flex items-center gap-4">
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                {titleText}
                <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">
                  ({data?.totalElements || 0} kết quả)
                </span>
              </h1>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="text-center text-red-500 py-10">
              Error fetching products. Please try again later.
            </div>
          ) : products.length === 0 ? (
            <div className="text-center text-gray-500 py-10">
              Không tìm thấy sản phẩm nào phù hợp.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((p) => (
                <CatalogItem key={p.id} product={p} />
              ))}
            </div>
          )}

          {data && data.totalPages > 1 && (
            <Pagination totalPages={data.totalPages} />
          )}
        </div>
      </div>


    </div>
  )
}
