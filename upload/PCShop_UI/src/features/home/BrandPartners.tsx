import React from 'react'
import { Card, CardContent } from '@/components/ui/card'

export const BrandPartners: React.FC = () => {
  const brands = ['ASUS', 'DELL', 'HP', 'APPLE', 'MSI', 'ACER', 'LG']

  return (
    <section className="mt-16 pb-12">
      <h2 className="text-center text-sm font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-8">
        THƯƠNG HIỆU ĐỐI TÁC
      </h2>
      <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-6 opacity-80 hover:opacity-100 transition-opacity duration-500">
        {brands.map((brand) => (
          <Card
            key={brand}
            className="min-w-[120px] hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <CardContent className="px-6 py-3 flex items-center justify-center font-black italic text-muted-foreground hover:text-primary">
              {brand}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
