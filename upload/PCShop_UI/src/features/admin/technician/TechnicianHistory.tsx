import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { pcBuildService, type PcBuildResponse } from '@/features/pc-builder/services/PcBuildService'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Skeleton } from '@/components/ui/skeleton'

export const TechnicianHistory = () => {
  const [builds, setBuilds] = useState<PcBuildResponse[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const fetchHistory = async () => {
    if (!user) return
    try {
      setLoading(true)
      const res = await pcBuildService.getHistoryBuilds(user.id || 'none')
      if (res.data) setBuilds(res.data)
    } catch (err) {
      console.error("Lỗi lấy danh sách", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [user])

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white border-b pb-4">Lịch Sử Công Việc (History)</h2>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[150px] w-full rounded-xl" />
        </div>
      ) : builds.length === 0 ? (
        <div className="text-center p-12 bg-white dark:bg-slate-900 border rounded-xl shadow-sm">
          <p className="text-slate-500 font-medium">Chưa có lịch sử lắp ráp hoàn thành nào.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {builds.map(b => (
            <Card key={b.id} className="border-l-4 border-l-emerald-500 shadow-sm opacity-80 hover:opacity-100 transition-opacity">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-bold flex justify-between items-center">
                  Mã đơn: #{b.id?.substring(0,6).toUpperCase()}
                  <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full font-semibold uppercase">Completed</span>
                </CardTitle>
                <CardDescription className="font-medium text-slate-700 dark:text-slate-300">Cấu hình: {b.name || 'PC Tự Chọn'}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between items-center">
                    <span>Tổng tiền:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{b.totalEstimated?.toLocaleString('vi-VN')} đ</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
