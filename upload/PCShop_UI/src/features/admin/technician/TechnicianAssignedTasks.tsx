import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { pcBuildService, type PcBuildResponse } from '@/features/pc-builder/services/PcBuildService'
import { orderApi } from '@/features/checkout/api/orderApi'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Skeleton } from '@/components/ui/skeleton'

export const TechnicianAssignedTasks = () => {
  const [builds, setBuilds] = useState<PcBuildResponse[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const fetchAssigned = async () => {
    if (!user) return
    try {
      setLoading(true)
      const res = await pcBuildService.getAssignedBuilds(user.id || 'none')
      if (res.data) setBuilds(res.data)
    } catch (err) {
      console.error("Lỗi lấy danh sách", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAssigned()
  }, [user])

  const handleComplete = async (orderId: string) => {
    try {
      // 1. Gọi Complete trên Order Service (technician guide)
      await orderApi.completeOrder(orderId)
      // 2. Refresh lại ds
      fetchAssigned()
    } catch (err) {
      console.error("Lỗi hoàn thành", err)
      // Fallback update pc build specifically if there's no order connection in demo
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white border-b pb-4">Việc Của Tôi (Assigned Tasks)</h2>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[200px] w-full rounded-xl" />
        </div>
      ) : builds.length === 0 ? (
        <div className="text-center p-12 bg-white dark:bg-slate-900 border rounded-xl shadow-sm">
          <p className="text-slate-500 font-medium">Bạn chưa nhận đơn nào hoặc đã hoàn thành tất cả.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {builds.map(b => (
            <Card key={b.id} className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-bold flex justify-between items-center">
                  Mã đơn: #{b.id?.substring(0,6).toUpperCase()}
                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold uppercase">{b.status || 'CLAIMED'}</span>
                </CardTitle>
                <CardDescription className="font-medium text-slate-700 dark:text-slate-300">Cấu hình: {b.name || 'PC Tự Chọn'}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-2 mb-4 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between items-center">
                    <span>Số LK:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{b.selectedVariants?.length || 0} món</span>
                  </div>
                  <div className="flex justify-between items-center border-t pt-2 mt-2">
                    <span>Tổng tiền:</span>
                    <span className="font-bold text-blue-600">{b.totalEstimated?.toLocaleString('vi-VN')} đ</span>
                  </div>
                </div>
                
                {/* Note: the guide says trigger update order instead of PC build, assuming orderId = b.id in this simple scenario */}
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => handleComplete(b.id)}>
                  Hoàn Thành (Giao Hàng)
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
