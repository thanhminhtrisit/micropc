import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { pcBuildService, type PcBuildResponse } from '@/features/pc-builder/services/PcBuildService'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Skeleton } from '@/components/ui/skeleton'

export const TechnicianPendingTasks = () => {
  const [builds, setBuilds] = useState<PcBuildResponse[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const fetchPending = async () => {
    try {
      setLoading(true)
      const res = await pcBuildService.getPendingBuilds()
      if (res.data) setBuilds(res.data)
    } catch (err) {
      console.error("Lỗi lấy danh sách", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPending()
  }, [])

  const handleClaim = async (id: string) => {
    if (!user) return
    try {
      await pcBuildService.claimBuild(id, user.id || 'tech-01', user.fullname || 'Kỹ thuật viên')
      fetchPending()
    } catch (err) {
      console.error("Lỗi nhận đơn", err)
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white border-b pb-4">Việc Mới Chờ Nhận (Pending Tasks)</h2>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[200px] w-full rounded-xl" />
          <Skeleton className="h-[200px] w-full rounded-xl" />
        </div>
      ) : builds.length === 0 ? (
        <div className="text-center p-12 bg-white dark:bg-slate-900 border rounded-xl shadow-sm">
          <p className="text-slate-500 font-medium">Hiện không có PC Build nào đang chờ lắp ráp.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {builds.map(b => (
            <Card key={b.id} className="border-l-4 border-l-orange-500 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-bold flex justify-between items-center">
                  Mã đơn: #{b.id?.substring(0,6).toUpperCase()}
                  <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full font-semibold uppercase">Pending</span>
                </CardTitle>
                <CardDescription className="font-medium text-slate-700 dark:text-slate-300">Cấu hình: {b.name || 'PC Tự Chọn'}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-slate-500">Dự kiến:</span>
                  <span className="font-bold text-blue-600">{b.totalEstimated ? b.totalEstimated.toLocaleString('vi-VN') : 0} đ</span>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => handleClaim(b.id)}>
                  Nhận Đơn Lắp Ráp
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
