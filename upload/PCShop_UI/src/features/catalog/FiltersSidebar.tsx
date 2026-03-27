import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { useBrands, useVariants, useVariantOptions } from './hooks/useCatalogFilters'
import type { Variant } from '../products/types/variant.types'

// Sub-component to fetch and render options for a specific variant
const VariantOptionsList: React.FC<{ variantId: string; selectedIds: string[]; onChange: (id: string, checked: boolean) => void }> = ({ variantId, selectedIds, onChange }) => {
  const { data: options, isLoading } = useVariantOptions(variantId)

  if (isLoading) return <div className="text-xs text-slate-400">Loading...</div>
  if (!options || options.length === 0) return <div className="text-xs text-slate-400">No options</div>

  return (
    <div className="space-y-2">
      {options.map((opt) => (
        <label key={opt.id} className="flex items-center gap-3 cursor-pointer group">
          <input
            className="custom-checkbox h-4 w-4 rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark text-primary focus:ring-primary"
            type="checkbox"
            checked={selectedIds.includes(opt.id)}
            onChange={(e) => onChange(opt.id, e.target.checked)}
          />
          <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-primary dark:group-hover:text-primary transition-colors">
            {opt.value}
          </span>
        </label>
      ))}
    </div>
  )
}

export const FiltersSidebar: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: brands, isLoading: loadingBrands } = useBrands()
  const { data: variants, isLoading: loadingVariants } = useVariants()

  // Helper to get array from search params safely
  const getParamArray = (key: string) => searchParams.getAll(key)

  const selectedBrandIds = getParamArray('brandIds')
  const selectedVariantOptionIds = getParamArray('variantOptionIds')

  const handleBrandChange = (id: string, checked: boolean) => {
    const newParams = new URLSearchParams(searchParams)
    if (checked) {
      newParams.append('brandIds', id)
    } else {
      const currentBrands = newParams.getAll('brandIds').filter(bId => bId !== id)
      newParams.delete('brandIds')
      currentBrands.forEach(bId => newParams.append('brandIds', bId))
    }
    // Reset to page 0 when filter changes
    newParams.set('page', '0')
    setSearchParams(newParams)
  }

  const handleVariantOptionChange = (id: string, checked: boolean) => {
    const newParams = new URLSearchParams(searchParams)
    if (checked) {
      newParams.append('variantOptionIds', id)
    } else {
      const currentOpts = newParams.getAll('variantOptionIds').filter(oId => oId !== id)
      newParams.delete('variantOptionIds')
      currentOpts.forEach(oId => newParams.append('variantOptionIds', oId))
    }
    newParams.set('page', '0')
    setSearchParams(newParams)
  }

  const handleClearAll = () => {
    const newParams = new URLSearchParams(searchParams)
    newParams.delete('brandIds')
    newParams.delete('variantOptionIds')
    newParams.set('page', '0')
    setSearchParams(newParams)
  }

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newParams = new URLSearchParams(searchParams)
    if (e.target.value) {
      newParams.set('sort', e.target.value)
    } else {
      newParams.delete('sort')
    }
    newParams.set('page', '0')
    setSearchParams(newParams)
  }

  const currentSort = searchParams.get('sort') || ''

  return (
    <aside className="w-64 shrink-0 hidden lg:block sticky top-[80px] max-h-[calc(100vh-100px)] overflow-y-auto pr-2 custom-scrollbar pb-10">
      <div className="bg-white dark:bg-background-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5 space-y-8">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
          <h3 className="font-bold flex items-center gap-2 text-gray-900 dark:text-white">
            <span className="material-symbols-outlined text-primary">filter_list</span>
            Phân loại
          </h3>
          <button onClick={handleClearAll} className="text-xs text-primary font-medium hover:underline">
            Xóa tất cả
          </button>
        </div>

        {/* Brands Section */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
            <span className="material-symbols-outlined text-sm">sell</span>
            Thương hiệu
          </h4>
          {loadingBrands ? (
            <div className="text-xs text-slate-400">Đang tải...</div>
          ) : (
            <div className="space-y-2">
              {brands?.map((brand) => (
                <label key={brand.id} className="flex items-center gap-3 cursor-pointer group">
                  <input
                    className="custom-checkbox h-4 w-4 rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark text-primary focus:ring-primary"
                    type="checkbox"
                    checked={selectedBrandIds.includes(brand.id)}
                    onChange={(e) => handleBrandChange(brand.id, e.target.checked)}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-primary dark:group-hover:text-primary transition-colors">
                    {brand.name}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic Variants Sections */}
        {loadingVariants ? (
          <div className="text-xs text-slate-400">Đang tải...</div>
        ) : (
          variants
            ?.filter((v, i, a) => a.findIndex(t => t.name.toLowerCase().trim() === v.name.toLowerCase().trim()) === i)
            .map((variant: Variant) => (
            <div key={variant.id} className="space-y-3">
              <h4 className="text-sm font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                <span className="material-symbols-outlined text-sm">memory</span>
                {variant.name}
              </h4>
              <VariantOptionsList 
                variantId={variant.id} 
                selectedIds={selectedVariantOptionIds}
                onChange={handleVariantOptionChange}
              />
            </div>
          ))
        )}

        {/* Price Sorting */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
            <span className="material-symbols-outlined text-sm">payments</span>
            Giá
          </h4>
          <select 
            value={currentSort}
            onChange={handleSortChange}
            className="w-full text-sm border-gray-200 dark:border-gray-800 bg-white dark:bg-background-dark text-gray-900 dark:text-white rounded-lg py-2 pl-3 pr-8 focus:ring-primary focus:border-primary transition-colors cursor-pointer outline-none"
          >
            <option value="">Mặc định</option>
            <option value="price,asc">Từ thấp đến cao</option>
            <option value="price,desc">Từ cao đến thấp</option>
          </select>
        </div>
      </div>
    </aside>
  )
}
