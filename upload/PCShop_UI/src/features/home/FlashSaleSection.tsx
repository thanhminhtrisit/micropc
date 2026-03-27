import React, { useEffect, useState } from 'react'
import { ProductCard } from '../catalog/ProductCard'
import { Zap, Clock, ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { Link } from 'react-router-dom'
import { productService } from '@/features/catalog/services/ProductService'
import type { ProductDTO } from '@/shared/types'

export const FlashSaleSection: React.FC = () => {
  const [products, setProducts] = useState<ProductDTO[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProds = async () => {
      try {
        // Fetch active products and randomly display some as flash sale for now
        const res = await productService.getActiveProducts()
        if (res.data) {
          // just an example slice
          setProducts(res.data.slice(0, 4))
        }
      } catch (error) {
        console.error("Failed to fetch flash sale products", error)
      } finally {
        setLoading(false)
      }
    }
    fetchProds()
  }, [])

  return (
    <section className="mt-12 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="bg-destructive text-destructive-foreground font-black italic px-4 py-2 rounded-lg flex items-center gap-1 shadow-sm shadow-destructive/20">
            <Zap className="size-5" />
            FLASH SALE
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Clock className="size-5 text-muted-foreground mr-1" />
            Kết thúc sau:
            <span className="bg-foreground text-background px-2 py-0.5 rounded font-bold">05</span> :
            <span className="bg-foreground text-background px-2 py-0.5 rounded font-bold">19</span> :
            <span className="bg-foreground text-background px-2 py-0.5 rounded font-bold">45</span>
          </div>
        </div>
        <Link to="/products" className={cn(buttonVariants({ variant: "link" }), "text-destructive font-bold p-0 gap-1 hover:gap-2 transition-all")}>
          Xem tất cả <ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
             <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[250px] w-full rounded-xl" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))
        ) : products.length > 0 ? (
           products.map(p => (
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            <ProductCard key={p.id} product={p as any} />
          ))
        ) : (
          <div className="col-span-full py-8 text-center text-muted-foreground border rounded-xl bg-muted/20">
            Không có sản phẩm Flash Sale nào.
          </div>
        )}
      </div>
    </section>
  )
}
