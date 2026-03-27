import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import React, { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { orderApi } from '@/features/checkout/api/orderApi'
import type { OrderHistoryResponse } from '@/shared/types/CheckoutType'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export default function OrdersPage(): React.ReactElement {
  const [activeTab, setActiveTab] = useState('Tất Cả')
  const [page, setPage] = useState(0)

  const [size] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [searchInput, setSearchInput] = useState('')

  // Dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    orderId: number | string | null
    action: 'confirm' | 'cancel' | null
  }>({
    isOpen: false,
    orderId: null,
    action: null,
  })

  const queryClient = useQueryClient()

  const mapTabToStatus = (tab: string) => {
    switch (tab) {
      case 'Đang Chờ':
        return 'PENDING'
      case 'Đang Xử Lý':
        return 'PROCESSING'
      case 'Đã Giao':
        return 'SHIPPED'
      case 'Hoàn Thành':
        return 'DELIVERED'
      case 'Đã Hủy':
        return 'CANCELLED'
      case 'Tất Cả':
      default:
        return undefined
    }
  }

  const { data: response, isLoading } = useQuery({
    queryKey: ['adminOrdersHistory', page, size, keyword, activeTab],
    queryFn: async () => {
      const res = await orderApi.getAdminOrderHistory({
        page,
        size,
        keyword: keyword || undefined,
        status: mapTabToStatus(activeTab),
      })
      return res.json()
    },
  })

  const ordersData: OrderHistoryResponse[] = response?.content || []
  const totalPages = response?.totalPages || 1
  const totalElements = response?.totalElements || 0

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Hoàn Thành
          </span>
        )
      case 'shipped':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
            Đã Giao
          </span>
        )
      case 'pending':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Đang Chờ
          </span>
        )
      case 'processing':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
            Đang Xử Lý
          </span>
        )
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800">
            Đã Hủy
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {status}
          </span>
        )
    }
  }

  const confirmOrderMutation = useMutation({
    mutationFn: (orderId: string | number) => orderApi.confirmOrder(orderId),
    onSuccess: () => {
      toast.success('Xác nhận đơn hàng thành công!')
      queryClient.invalidateQueries({ queryKey: ['adminOrdersHistory'] })
      setConfirmDialog({ isOpen: false, orderId: null, action: null })
    },
    onError: (error) => {
      console.error(error)
      toast.error('Có lỗi xảy ra khi xác nhận đơn hàng.')
    },
  })

  const cancelOrderMutation = useMutation({
    mutationFn: (orderId: string | number) => orderApi.cancelOrder(orderId),
    onSuccess: () => {
      toast.success('Hủy đơn hàng thành công!')
      queryClient.invalidateQueries({ queryKey: ['adminOrdersHistory'] })
      setConfirmDialog({ isOpen: false, orderId: null, action: null })
    },
    onError: (error) => {
      console.error(error)
      toast.error('Có lỗi xảy ra khi hủy đơn hàng.')
    },
  })

  const handleActionClick = (
    orderId: string | number,
    action: 'confirm' | 'cancel'
  ) => {
    setConfirmDialog({ isOpen: true, orderId, action })
  }

  const handleConfirmAction = () => {
    if (!confirmDialog.orderId) return
    if (confirmDialog.action === 'confirm') {
      confirmOrderMutation.mutate(confirmDialog.orderId)
    } else if (confirmDialog.action === 'cancel') {
      cancelOrderMutation.mutate(confirmDialog.orderId)
    }
  }

  return (
    <div className="flex-1 flex flex-col w-full min-h-screen font-sans">
      {/* Action Dialog */}
      <AlertDialog
        open={confirmDialog.isOpen}
        onOpenChange={(open) =>
          !open &&
          setConfirmDialog({ isOpen: false, orderId: null, action: null })
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDialog.action === 'confirm'
                ? 'Xác nhận đơn hàng'
                : 'Hủy đơn hàng'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDialog.action === 'confirm'
                ? 'Bạn có chắc chắn muốn xác nhận đơn hàng này? Hệ thống sẽ cập nhật số lượng tồn kho và chuyển trạng thái sang "Đang Xử Lý".'
                : 'Bạn có chắc chắn muốn hủy đơn hàng này? Tồn kho đã giữ sẽ được hoàn trả.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Đóng lại</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                handleConfirmAction()
              }}
              disabled={
                confirmOrderMutation.isPending || cancelOrderMutation.isPending
              }
              className={
                confirmDialog.action === 'confirm'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }
            >
              {confirmOrderMutation.isPending || cancelOrderMutation.isPending
                ? 'Đang xử lý...'
                : 'Đồng ý'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Header */}
      <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-6 sm:px-8">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-500 dark:text-slate-400">Quản Trị</span>
          <span className="text-slate-300 dark:text-slate-600 material-symbols-outlined text-sm">
            chevron_right
          </span>
          <span className="font-semibold text-slate-900 dark:text-white tracking-tight">
            Đơn Hàng
          </span>
        </div>
        <div className="flex items-center gap-5">
          <div className="relative group cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute 1 top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-950"></span>
          </div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>
          <div className="flex items-center gap-3 cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              AS
            </div>
            <div className="hidden md:block text-sm">
              <p className="font-medium text-slate-900 dark:text-white leading-none">
                Nhân Viên
              </p>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                Quản Trị Viên
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 sm:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Page Title & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                Tổng Quan Đơn Hàng
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
                Quản lý và theo dõi đơn hàng, xử lý giao hàng và giám sát doanh
                thu cửa hàng.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm h-auto"
              >
                <span className="material-symbols-outlined text-[1.1rem]">
                  print
                </span>
                <span className="text-sm font-semibold">In</span>
              </Button>
              <Button className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-md hover:shadow-lg h-auto">
                <span className="material-symbols-outlined text-[1.1rem]">
                  download
                </span>
                <span className="text-sm font-semibold">Xuất CSV</span>
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800/50 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="material-symbols-outlined text-6xl text-blue-600">
                  shopping_bag
                </span>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Tổng Số Đơn
              </p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                1,248
              </h3>
              <div className="flex items-center gap-2 mt-4 text-sm">
                <span className="flex items-center text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-md">
                  <span className="material-symbols-outlined text-[1rem]">
                    trending_up
                  </span>{' '}
                  12.5%
                </span>
                <span className="text-slate-400">so với tháng trước</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800/50 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="material-symbols-outlined text-6xl text-amber-500">
                  pending_actions
                </span>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Đang Chờ & Xử Lý
              </p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                45
              </h3>
              <div className="flex items-center gap-2 mt-4 text-sm">
                <span className="flex items-center text-amber-600 dark:text-amber-500 font-medium bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-md">
                  Cần xử lý
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800/50 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="material-symbols-outlined text-6xl text-emerald-500">
                  payments
                </span>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Tổng Doanh Thu
              </p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                $84,520
              </h3>
              <div className="flex items-center gap-2 mt-4 text-sm">
                <span className="flex items-center text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-md">
                  <span className="material-symbols-outlined text-[1rem]">
                    trending_up
                  </span>{' '}
                  8.2%
                </span>
                <span className="text-slate-400">so với tháng trước</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800/50 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="material-symbols-outlined text-6xl text-indigo-500">
                  local_shipping
                </span>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Đã Giao Hôm Nay
              </p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                128
              </h3>
              <div className="flex items-center gap-2 mt-4 text-sm">
                <span className="flex items-center text-slate-500 dark:text-slate-400">
                  Trên mục tiêu 150
                </span>
              </div>
            </div>
          </div>

          {/* Orders Table Section */}
          <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden flex flex-col">
            {/* Table Header / Controls */}
            <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/20">
              <div className="flex bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl w-full sm:w-auto overflow-x-auto custom-scrollbar">
                {[
                  'Tất Cả',
                  'Đang Chờ',
                  'Đã Thanh Toán',
                  'Đang Xử Lý',
                  'Đã Giao',
                  'Hoàn Thành',
                  'Đã Hủy',
                ].map((tab) => (
                  <Button
                    key={tab}
                    variant="ghost"
                    onClick={() => {
                      setActiveTab(tab)
                      setPage(0)
                    }}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap transition-all h-auto ${
                      activeTab === tab
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-600 hover:bg-white'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {tab}
                  </Button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setKeyword(searchInput)
                    setPage(0)
                  }}
                  className="flex-1 sm:min-w-[300px]"
                >
                  <div className="relative group w-full">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      search
                    </span>
                    <Input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Tìm kiếm theo Mã đơn, Khách hàng, SĐT..."
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder:text-slate-400 h-auto"
                    />
                  </div>
                </form>
                <Button
                  variant="outline"
                  size="icon"
                  className="flex items-center justify-center w-10 h-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-slate-500/30"
                >
                  <span className="material-symbols-outlined">filter_list</span>
                </Button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto min-h-[300px]">
              <Table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow className="bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800/80">
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      Mã Đơn
                    </TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Khách Hàng
                    </TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Ngày
                    </TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">
                      Tổng
                    </TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Thanh Toán
                    </TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Trạng Thái
                    </TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">
                      Hành Động
                    </TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">
                      Thao Tác
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      </TableCell>
                    </TableRow>
                  ) : ordersData.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-8 text-slate-500"
                      >
                        Không tìm thấy đơn hàng nào.
                      </TableCell>
                    </TableRow>
                  ) : (
                    ordersData.map((order) => (
                      <TableRow
                        key={order.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors group"
                      >
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <span className="font-semibold text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
                            {order.orderNumber}
                          </span>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-900 dark:text-white">
                              {order.customerName}
                            </span>
                            <span className="text-sm text-slate-500 dark:text-slate-400">
                              {order.customerPhone}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <span className="text-slate-600 dark:text-slate-300">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap text-right">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {order.grandTotal?.toLocaleString()} VNĐ
                          </span>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {order.totalItems} sản phẩm
                          </p>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          {order.installmentTerm ? (
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                                Trả góp ({order.installmentTerm} tháng)
                              </span>
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                {(order.monthlyPayment ?? 0).toLocaleString()}
                                đ/tháng
                              </span>
                            </div>
                          ) : (
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              Trả thẳng ({order.paymentMethod || 'COD'})
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(order.status)}
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap text-center">
                          {order.status?.toUpperCase() === 'PENDING' && (
                            <div className="flex items-center justify-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleActionClick(order.id, 'confirm')
                                }
                                className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-emerald-200"
                                title="Xác nhận đơn"
                              >
                                <span className="material-symbols-outlined text-[1.1rem]">
                                  check
                                </span>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleActionClick(order.id, 'cancel')
                                }
                                className="bg-rose-50 text-rose-600 hover:bg-rose-100 border-rose-200"
                                title="Hủy đơn"
                              >
                                <span className="material-symbols-outlined text-[1.1rem]">
                                  close
                                </span>
                              </Button>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="inline-flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/40 outline-none">
                              <span className="material-symbols-outlined text-[1.25rem]">
                                more_horiz
                              </span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-40 rounded-xl"
                            >
                              <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2">
                                <span className="material-symbols-outlined text-[1.1rem]">
                                  visibility
                                </span>
                                <span className="font-medium">Chi tiết</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2 text-amber-600 focus:text-amber-600">
                                <span className="material-symbols-outlined text-[1.1rem]">
                                  edit
                                </span>
                                <span className="font-medium">Sửa</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2 text-red-600 focus:text-red-600">
                                <span className="material-symbols-outlined text-[1.1rem]">
                                  delete
                                </span>
                                <span className="font-medium">Xóa</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-4 sm:p-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/20">
                <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  Hiển thị{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {page * size + 1}
                  </strong>{' '}
                  đến{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {Math.min((page + 1) * size, totalElements)}
                  </strong>{' '}
                  trên{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {totalElements}
                  </strong>{' '}
                  kết quả
                </span>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-sm">
                      chevron_left
                    </span>
                  </Button>

                  <span className="px-2 text-sm text-slate-600 dark:text-slate-400 font-medium font-sans">
                    Trang {page + 1} / {totalPages}
                  </span>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= totalPages - 1}
                    className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-sm">
                      chevron_right
                    </span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
