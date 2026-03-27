import React, { useEffect, useState } from 'react'
import { ProductCard } from '../catalog/ProductCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { productService } from '@/features/catalog/services/ProductService'
import { categoryService, type CategoryDTO } from '@/features/catalog/services/CategoryService'
import type { ProductDTO } from '@/shared/types'

export const BestSellerSection: React.FC = () => {
  const [categories, setCategories] = useState<CategoryDTO[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [products, setProducts] = useState<ProductDTO[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await categoryService.getRootCategories()
        if (res.data && res.data.length > 0) {
          const topCats = res.data.slice(0, 4)
          setCategories(topCats)
          setSelectedCategory(topCats[0].id)
        }
      } catch (err) {
        console.error("Failed to fetch top categories", err)
      }
    }
    fetchCats()
  }, [])

  useEffect(() => {
    if (!selectedCategory) return

    const fetchProds = async () => {
      setLoading(true)
      try {
        const res = await productService.getProductsByCategory(selectedCategory)
        if (res.data) {
          setProducts(res.data.slice(0, 4))
        }
      } catch (error) {
        console.error("Failed to fetch products for category", error)
      } finally {
        setLoading(false)
      }
    }
    fetchProds()
  }, [selectedCategory])

  return (
    <section className="mt-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-foreground uppercase">Sản Phẩm Bán Chạy</h2>
        <div className="flex flex-wrap gap-2">
          {categories.length > 0 ? categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              onClick={() => setSelectedCategory(category.id)}
              className="rounded-full"
            >
              {category.name}
            </Button>
          )) : (
            <Skeleton className="h-10 w-24 rounded-full" />
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[250px] w-full rounded-xl" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))
        ) : products.length > 0 ? (
          products.map((p, i) => (
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            <ProductCard key={p.id} product={p as any} featured={i === 0} />
          ))
        ) : (
          <div className="col-span-full py-8 text-center text-muted-foreground border rounded-xl bg-muted/20">Không có sản phẩm nào.</div>
        )}
      </div>
    </section>
  )
}
