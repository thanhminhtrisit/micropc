import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { orderApi } from '@/features/checkout/api/orderApi'
import { paymentApi } from '@/features/checkout/api/paymentApi'
import { toast } from 'sonner'
import type { OrderHistoryResponse, PaymentSchedule } from '@/shared/types/CheckoutType'

const ORDER_STATUS: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PENDING: { label: 'Chờ xác nhận', variant: 'secondary' },
  PROCESSING: { label: 'Đang xử lý', variant: 'default' },
  SHIPPING: { label: 'Đang giao', variant: 'outline' },
  DELIVERED: { label: 'Đã hoàn thành', variant: 'default' },
  CANCELLED: { label: 'Đã hủy', variant: 'destructive' },
}

const TABS = ['Tất Cả', 'Chờ xác nhận', 'Đang xử lý', 'Đang giao', 'Đã hoàn thành', 'Đã hủy']
const mapTabToStatus = (tab: string) => {
  switch (tab) {
    case 'Chờ xác nhận': return 'PENDING'
    case 'Đang xử lý': return 'PROCESSING'
    case 'Đang giao': return 'SHIPPING'
    case 'Đã hoàn thành': return 'DELIVERED'
    case 'Đã hủy': return 'CANCELLED'
    default: return undefined
  }
}

export const CustomerOrdersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Tất Cả')
  const [page, setPage] = useState(0)
  const [size] = useState(10)
  
  const [selectedOrderSummary, setSelectedOrderSummary] = useState<OrderHistoryResponse | null>(null)
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [fullOrderDetails, setFullOrderDetails] = useState<any>(null)
  const [schedules, setSchedules] = useState<PaymentSchedule[]>([])
  const [loadingDetails, setLoadingDetails] = useState(false)

  const { data: response, isLoading } = useQuery({
    queryKey: ['myOrderHistory', page, size, activeTab],
    queryFn: async () => {
      const res = await orderApi.getMyOrderHistory({
        page,
        size,
        status: mapTabToStatus(activeTab)
      })
      return res.json()
    }
  })

  // Khi selectedOrderSummary thay đổi, load full chi tiết đơn hàng & kỳ thanh toán
  useEffect(() => {
    if (!selectedOrderSummary) {
      setFullOrderDetails(null)
      setSchedules([])
      return
    }

    const fetchDetails = async () => {
      try {
        setLoadingDetails(true)
        const [orderRes, schedulesRes] = await Promise.all([
          orderApi.getOrderById(selectedOrderSummary.id),
          orderApi.getOrderSchedules(selectedOrderSummary.id)
        ])
        
        if (orderRes.ok) {
          const oData = await orderRes.json()
          setFullOrderDetails(oData.data || oData)
        }
        
        if (schedulesRes.ok) {
          const sData = await schedulesRes.json()
          setSchedules(sData.data || [])
        } else {
          setSchedules([])
        }
      } catch (error) {
        console.error('Lỗi tải chi tiết đơn:', error)
      } finally {
        setLoadingDetails(false)
      }
    }
    fetchDetails()
  }, [selectedOrderSummary])

  const ordersData: OrderHistoryResponse[] = response?.content || []
  const totalPages = response?.totalPages || 1
  const totalElements = response?.totalElements || 0

  const handlePaySchedule = async (scheduleId: number) => {
    try {
      toast.loading('Đang khởi tạo thanh toán...', { id: 'pay_schedule' })
      const res = await paymentApi.paySchedule(scheduleId)
      const data = await res.json()
      if (res.ok && data.data?.paymentUrl) {
        toast.dismiss('pay_schedule')
        window.location.href = data.data.paymentUrl
      } else {
        toast.error(data.message || 'Lỗi khởi tạo thanh toán', { id: 'pay_schedule' })
      }
    } catch (error) {
      console.error(error)
      toast.error('Có lỗi xảy ra khi thanh toán', { id: 'pay_schedule' })
    }
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return ''
    try { return new Date(dateStr).toLocaleString('vi-VN') } catch { return dateStr }
  }
  const formatCurrency = (amount?: number) => amount ? amount.toLocaleString('vi-VN') + 'đ' : '0đ'

  return (
    <div className="flex flex-col gap-4 min-h-[500px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-2 mb-4 gap-4">
        <h3 className="text-3xl font-black tracking-tight">Đơn hàng của tôi</h3>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl w-full overflow-x-auto custom-scrollbar mb-2">
        {TABS.map((tab) => (
          <Button 
            key={tab}
            variant="ghost"
            onClick={() => { setActiveTab(tab); setPage(0); }}
            className={`px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap transition-all h-auto ${
              activeTab === tab 
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </Button>
        ))}
      </div>

      <Card className="overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-900/40">
              <TableRow>
                <TableHead className="whitespace-nowrap">Mã đơn hàng</TableHead>
                <TableHead className="whitespace-nowrap">Ngày đặt</TableHead>
                <TableHead className="whitespace-nowrap">Tổng tiền</TableHead>
                <TableHead className="whitespace-nowrap">Thanh toán</TableHead>
                <TableHead className="whitespace-nowrap">Trạng thái</TableHead>
                <TableHead className="text-right whitespace-nowrap">Chi tiết</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10">
                    <div className="w-6 h-6 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                  </TableCell>
                </TableRow>
              ) : ordersData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">Không tìm thấy đơn hàng nào.</TableCell>
                </TableRow>
              ) : (
                ordersData.map((order) => {
                  const statusInfo = ORDER_STATUS[order.status] ?? { label: order.status, variant: 'secondary' as const }
                  return (
                    <TableRow key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <TableCell className="font-bold text-primary">#{order.orderNumber ?? String(order.id)}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400">{formatDate(order.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 dark:text-slate-100">{formatCurrency(order.grandTotal)}</span>
                          <span className="text-xs text-slate-500">{order.totalItems} sản phẩm</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {order.installmentTerm ? (
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">Trả góp ({order.installmentTerm} tháng)</span>
                            <span className="text-xs text-slate-500">{formatCurrency(order.monthlyPayment ?? 0)}/tháng</span>
                          </div>
                        ) : (
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Trả thẳng ({order.paymentMethod || 'COD'})</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button variant={statusInfo.variant} size="sm" className="pointer-events-none text-xs h-auto py-1 px-3">
                          {statusInfo.label}
                        </Button>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedOrderSummary(order)}>
                          <Eye className="size-4 text-muted-foreground hover:text-foreground" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/20">
            <span className="text-sm text-slate-500 font-medium hidden sm:inline-block">
              Hiển thị {page * size + 1} - {Math.min((page + 1) * size, totalElements)} trên {totalElements}
            </span>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" size="icon" className="w-8 h-8"
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-sm font-medium px-2">Trang {page + 1} / {totalPages}</span>
              <Button 
                variant="outline" size="icon" className="w-8 h-8"
                onClick={() => setPage(p => p + 1)}
                disabled={page >= totalPages - 1}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Chi tiết đơn hàng Dialog */}
      <Dialog open={!!selectedOrderSummary} onOpenChange={(open) => !open && setSelectedOrderSummary(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center justify-between mt-2">
              Chi tiết đơn hàng #{selectedOrderSummary?.orderNumber ?? selectedOrderSummary?.id}
            </DialogTitle>
            <DialogDescription>
              <div className="flex flex-col gap-1 mt-2">
                <span>Đặt lúc: {formatDate(selectedOrderSummary?.createdAt)}</span>
                <span>
                  Trạng thái: <strong className="text-foreground">{selectedOrderSummary && (ORDER_STATUS[selectedOrderSummary.status]?.label ?? selectedOrderSummary.status)}</strong>
                </span>
                {selectedOrderSummary?.installmentTerm ? (
                   <span className="text-blue-600 font-medium">Phương thức: Trả góp qua {selectedOrderSummary.installmentBank} ({selectedOrderSummary.installmentTerm} tháng)</span>
                ) : (
                   <span>Phương thức: Trả thẳng ({selectedOrderSummary?.paymentMethod || 'COD'})</span>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 mt-2">
            <h4 className="font-bold text-base border-b pb-2">Sản phẩm</h4>
            
            {loadingDetails ? (
              <div className="py-8 text-center">
                <div className="w-6 h-6 border-4 border-slate-300 border-t-primary rounded-full animate-spin mx-auto"></div>
                <p className="mt-2 text-sm text-slate-500">Đang tải chi tiết...</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {fullOrderDetails?.orderItems?.map((item: { id: number, productNameSnapshot?: string, productName?: string, productVariantId?: string, unitPrice: number, quantity: number }) => (
                  <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3 bg-muted/30 rounded-lg border">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.productNameSnapshot || item.productName}</p>
                      <p className="text-xs text-muted-foreground">Phân loại: {item.productVariantId || 'Mặc định'}</p>
                    </div>
                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-1">
                      <span className="text-sm font-semibold">{formatCurrency(item.unitPrice)}</span>
                      <span className="text-xs text-muted-foreground">SL: {item.quantity}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-4 mt-2 border-t">
              <div className="flex flex-col gap-2 w-full sm:w-2/3 md:w-1/2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tạm tính</span>
                  <span>{formatCurrency(selectedOrderSummary?.subtotal || 0)}</span>
                </div>
                {Number(selectedOrderSummary?.shippingFee) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Phí vận chuyển</span>
                    <span>{formatCurrency(selectedOrderSummary?.shippingFee || 0)}</span>
                  </div>
                )}
                {Number(selectedOrderSummary?.discountTotal) > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Giảm giá</span>
                    <span>-{formatCurrency(selectedOrderSummary?.discountTotal || 0)}</span>
                  </div>
                )}
                {Number(selectedOrderSummary?.installmentFee) > 0 && (
                  <div className="flex justify-between text-sm text-amber-600">
                    <span>Phí chuyển đổi trả góp</span>
                    <span>+{formatCurrency(selectedOrderSummary?.installmentFee || 0)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg pt-2 mt-2 border-t">
                  <span>Tổng thanh toán</span>
                  <span className="text-primary">{formatCurrency(selectedOrderSummary?.grandTotal || 0)}</span>
                </div>
              </div>
            </div>

            {schedules.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="font-bold text-base mb-4 flex items-center justify-between">
                  <span>Tiến độ trả góp</span>
                  <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                    {formatCurrency(selectedOrderSummary?.monthlyPayment ?? 0)}/tháng
                  </span>
                </h4>
                <div className="flex flex-col gap-4 relative before:absolute before:top-0 before:bottom-0 before:left-4 before:w-px before:bg-slate-200 dark:before:bg-slate-800">
                  {schedules.map((schedule, index) => {
                    const isPaid = schedule.status === 'PAID';
                    const isPending = schedule.status === 'PENDING' || schedule.status === 'DUE';
                    const isOverdue = schedule.status === 'OVERDUE';
                    
                    return (
                      <div key={schedule.id} className="relative pl-12">
                        <div className={`absolute left-0 top-2 flex items-center justify-center w-8 h-8 rounded-full border-4 border-background shrink-0 z-10 ${isPaid ? 'bg-green-500 text-white' : isOverdue ? 'bg-red-500 text-white' : 'bg-slate-200 text-slate-500 dark:bg-slate-700'}`}>
                          <span className="text-xs font-bold">{index + 1}</span>
                        </div>
                        
                        <div className={`p-4 rounded-xl border shadow-sm transition-all hover:shadow-md ${isPaid ? 'bg-green-50/30 border-green-100' : 'bg-card'}`}>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                            <span className="font-bold text-primary text-base">{formatCurrency(schedule.amount)}</span>
                            <span className="text-xs font-medium px-2 py-1 rounded-md bg-muted/50">
                              Hạn chót: {new Date(schedule.dueDate).toLocaleDateString('vi-VN')}
                            </span>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3">
                            <span className={`text-xs font-bold uppercase tracking-wider ${isPaid ? 'text-green-600' : isOverdue ? 'text-red-600' : 'text-orange-500'}`}>
                              {schedule.status === 'PAID' ? 'Đã thanh toán' : isOverdue ? 'Quá hạn' : 'Đến hạn'}
                            </span>
                            
                            {(isPending || isOverdue) && (
                              <Button size="sm" onClick={() => handlePaySchedule(schedule.id)}>
                                Thanh toán kỳ này
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CustomerOrdersPage
