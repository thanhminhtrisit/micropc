import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cartItemApi } from '@/features/cart/api/cartApi'
import { pcBuildService } from '@/features/pc-builder/services/PcBuildService'
import { useQuery } from '@tanstack/react-query'
import { Monitor, ShoppingCart } from 'lucide-react'
import React, { useState } from 'react'
import { toast } from 'sonner'
import { PcBuildDetailModal } from './components/PcBuildDetailModal'

export const MyPcBuilds: React.FC = () => {
  const [selectedBuildId, setSelectedBuildId] = useState<string | null>(null)

  const { data: response, isLoading } = useQuery({
    queryKey: ['myPcBuilds'],
    queryFn: async () => {
      const res = await pcBuildService.getMyBuilds()
      return res.data || []
    },
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleAddToCart = async (buildId: string, variants: any[]) => {
    try {
      const myCartLocal = localStorage.getItem('myCart')
      if (!myCartLocal) {
        toast.error('Không tìm thấy giỏ hàng. Vui lòng đăng nhập lại!')
        return
      }
      const cartId = JSON.parse(myCartLocal).id

      if (!variants || variants.length === 0) {
        toast.error('Cấu hình này không có linh kiện nào!')
        return
      }

      toast.loading('Đang thêm vào giỏ hàng...', { id: 'add_pc_cart' })

      const requests = variants.map((variant) =>
        cartItemApi.addCartItem({
          cartId: cartId,
          productVariantId:
            variant.productVariantId ||
            variant.productVariant?.id ||
            variant.id,
          pcBuildId: buildId,
          quantity: variant.quantity || 1,
          unitPriceSnapshot:
            variant.productVariant?.price || variant.price || 0,
        })
      )
      await Promise.all(requests)

      toast.success('Đã thêm 1 bộ PC vào giỏ hàng!', { id: 'add_pc_cart' })

      // force a small reload or context refresh if necessary (useShop handles refreshCart occasionally but for now toast helps)
      setTimeout(() => (window.location.href = '/cart'), 800)
    } catch (e) {
      console.error(e)
      toast.error('Có lỗi xảy ra. Hãy thử lại!', { id: 'add_pc_cart' })
    }
  }

  const builds = response || []

  return (
    <div className="flex flex-col gap-4 min-h-125">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-2 mb-4 gap-4">
        <h3 className="text-3xl font-black tracking-tight">
          Cấu hình PC đã lưu
        </h3>
      </div>

      {isLoading ? (
        <div className="text-center py-10">
          <div className="w-6 h-6 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : builds.length === 0 ? (
        <Card className="p-12 border border-dashed border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center gap-4 text-slate-500">
          <Monitor size={48} className="text-slate-300" />
          <p className="text-lg font-medium">Bạn chưa lưu cấu hình PC nào.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {builds.map(
            (
              build: import('@/features/pc-builder/services/PcBuildService').PcBuildResponse
            ) => (
              <Card
                key={build.id}
                className="overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow flex flex-col cursor-pointer hover:border-blue-300 dark:hover:border-blue-700/50"
                onClick={() => setSelectedBuildId(build.id)}
              >
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                      <Monitor size={24} />
                    </div>
                    <div className="flex flex-col">
                      <h4 className="font-bold text-lg text-slate-900 dark:text-white line-clamp-1">
                        {build.name || 'Không có tên'}
                      </h4>
                      <p className="text-sm text-slate-500">
                        {build.selectedVariants?.length || 0} linh kiện
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col justify-between gap-4 p-5 grow">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Trạng thái:{' '}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {build.status}
                      </span>
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Tổng giá trị ước tính:{' '}
                      <span className="font-bold text-blue-600 dark:text-blue-400 text-lg">
                        {(build.totalEstimated || 0).toLocaleString()} ₫
                      </span>
                    </p>
                  </div>

                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAddToCart(build.id, build.selectedVariants || [])
                    }}
                    className="w-full flex items-center gap-2"
                    disabled={!build.selectedVariants?.length}
                  >
                    <ShoppingCart size={18} />
                    Thêm vào giỏ hàng
                  </Button>
                </div>
              </Card>
            )
          )}
        </div>
      )}

      <PcBuildDetailModal
        buildId={selectedBuildId}
        onClose={() => setSelectedBuildId(null)}
      />
    </div>
  )
}

export default MyPcBuilds
