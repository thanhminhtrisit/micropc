import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Component } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { categoryService, type CategoryDTO } from '../catalog/services/CategoryService'

export const SidebarMenu: React.FC = () => {
  const [categories, setCategories] = useState<CategoryDTO[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryService.getRootCategories()
        if (response.data) {
          setCategories(response.data)
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  return (
    <Card className="w-[260px] shrink-0 overflow-hidden flex flex-col h-[420px] rounded-2xl shadow-lg border">
      <div className="bg-primary text-primary-foreground p-3 flex items-center gap-2 font-bold uppercase text-sm">
        <Component className="size-5" />
        DANH MỤC SẢN PHẨM
      </div>
      <CardContent className="p-2 flex-1 flex flex-col justify-start overflow-y-auto custom-scrollbar">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2">
              <Skeleton className="size-6 rounded-full shrink-0" />
              <Skeleton className="h-4 w-full rounded" />
            </div>
          ))
        ) : categories.length > 0 ? (
          categories.slice(0, 10).map((c) => (
            <Link
              key={c.id}
              to={`/products?category=${c.slug}`}
              className="flex items-center gap-3 px-4 py-2 hover:bg-muted transition-colors group rounded-md"
            >
              <div className="size-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Component className="size-3.5" />
              </div>
              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                {c.name}
              </span>
            </Link>
          ))
        ) : (
          <div className="text-sm text-center p-4 text-muted-foreground">Không có danh mục nào.</div>
        )}
      </CardContent>
    </Card>
  )
}
