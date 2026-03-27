import React from 'react'
import type { VariantOption } from '../products/types/variant.types'

interface Props {
  optionsByVariant?: Record<string, VariantOption[]>
  optionCounts?: Record<string, number>
}

export const ProductSpecsSidebar: React.FC<Props> = ({ optionsByVariant = {} }) => {
  // Extract dynamic variant specs (merging values if multiple options exist)
  const specs = Object.entries(optionsByVariant).map(([type, options]) => {
    const values = options.map(opt => opt.value).join(', ')
    return {
      label: type,
      value: values
    }
  })

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm mb-6">
      <div className="bg-primary dark:bg-primary/20 px-6 py-4 border-b border-primary/10">
        <h3 className="text-white dark:text-primary font-bold text-lg">Thông số kỹ thuật</h3>
      </div>
      <div className="p-2">
        {specs.length > 0 ? (
          specs.map((spec, idx) => (
            <div key={spec.label} className={`flex justify-between p-3 text-sm rounded ${idx % 2 === 1 ? 'bg-slate-50 dark:bg-slate-800/50' : ''}`}>
              <span className="text-slate-500 font-medium">{spec.label}</span>
              <span className="font-bold text-slate-900 dark:text-white text-right ml-4">{spec.value}</span>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-slate-400 italic text-sm">
            Thông tin đang được cập nhật...
          </div>
        )}
      </div>
      <button className="w-full py-4 text-primary text-xs font-bold border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors uppercase tracking-widest">
        Xem chi tiết thông số
      </button>
    </div>
  )
}
