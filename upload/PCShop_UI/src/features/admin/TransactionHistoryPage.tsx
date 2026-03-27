import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderApi } from '@/features/checkout/api/orderApi';
import type { OrderHistoryResponse } from '@/shared/types/CheckoutType';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";

export default function TransactionHistoryPage(): React.ReactElement {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [userIdInput, setUserIdInput] = useState('');
  const [userId, setUserId] = useState('');
  const [status, setStatus] = useState('Tất Cả');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Debounce for keyword and userId searches
  useEffect(() => {
    const handler = setTimeout(() => {
      setKeyword(searchInput);
      setUserId(userIdInput);
      setPage(0);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchInput, userIdInput]);

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['adminTransactionHistory', page, size, keyword, userId, status, fromDate, toDate],
    queryFn: async () => {
      let fromIso, toIso;
      if (fromDate) fromIso = `${fromDate}T00:00:00`;
      if (toDate) toIso = `${toDate}T23:59:59`;
      
      const res = await orderApi.getAdminOrderHistory({
        page,
        size,
        keyword: keyword || undefined,
        status: status,
        userId: userId || undefined,
        from: fromIso,
        to: toIso
      });
      
      if (!res.ok) {
        if (res.status === 403) throw new Error('403');
        throw new Error('API_ERROR');
      }
      return res.json();
    },
    retry: false
  });

  useEffect(() => {
    if (error && error.message === 'API_ERROR') {
      alert("Đã xảy ra lỗi khi tải dữ liệu giao dịch.");
    }
  }, [error]);

  const ordersData: OrderHistoryResponse[] = response?.content || [];
  const totalPages = response?.totalPages || 1;
  const totalElements = response?.totalElements || 0;

  if (error && error.message === '403') {
    return (
      <div className="flex-1 flex flex-col w-full min-h-screen font-sans justify-center items-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-4">
          <span className="material-symbols-outlined text-6xl text-red-500">lock</span>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">You do not have permission</h1>
          <p className="text-slate-500">Bạn không có quyền truy cập trang lịch sử giao dịch này.</p>
        </div>
      </div>
    );
  }

  const getStatusBadge = (orderStatus: string) => {
    switch (orderStatus?.toLowerCase()) {
      case 'completed':
      case 'delivered':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">Hoàn Thành</span>;
      case 'shipped':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">Đã Giao</span>;
      case 'pending':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">Đang Chờ</span>;
      case 'processing':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">Đang Xử Lý</span>;
      case 'cancelled':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">Đã Hủy</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">{orderStatus}</span>;
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full min-h-screen font-sans">
      <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/50 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-6 sm:px-8">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-500">Quản Trị</span>
          <span className="text-slate-300 material-symbols-outlined text-sm">chevron_right</span>
          <span className="font-semibold text-slate-900">Lịch Sử Giao Dịch</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6 sm:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Lịch Sử Giao Dịch</h1>
              <p className="text-slate-500 mt-2 max-w-2xl">Tra cứu, lọc và phân tích dữ liệu giao dịch chi tiết của khách hàng.</p>
            </div>
          </div>

          {/* Filters Section */}
          <div className="bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase">Tìm kiếm chung</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
                  <Input 
                    type="text" 
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Mã đơn, SĐT..." 
                    className="pl-9 bg-slate-50 border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase">User ID</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">person</span>
                  <Input 
                    type="text" 
                    value={userIdInput}
                    onChange={(e) => setUserIdInput(e.target.value)}
                    placeholder="Lọc theo User ID..." 
                    className="pl-9 bg-slate-50 border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase">Trạng Thái</label>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(0);
                  }}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm outline-none text-slate-700 dark:text-slate-300 h-10 w-full"
                >
                  <option value="Tất Cả">Tất cả trạng thái</option>
                  <option value="PENDING">Đang Chờ (PENDING)</option>
                  <option value="PROCESSING">Đang Xử Lý (PROCESSING)</option>
                  <option value="SHIPPED">Đã Giao (SHIPPED)</option>
                  <option value="DELIVERED">Hoàn Thành (DELIVERED)</option>
                  <option value="CANCELLED">Đã Hủy (CANCELLED)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase">Từ Ngày</label>
                <Input 
                  type="date" 
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    setPage(0);
                  }}
                  className="bg-slate-50 border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase">Đến Ngày</label>
                <Input 
                  type="date" 
                  value={toDate}
                  onChange={(e) => {
                    setToDate(e.target.value);
                    setPage(0);
                  }}
                  className="bg-slate-50 border-slate-200 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Table Section */}
          <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
            <div className="overflow-x-auto flex-1">
              <Table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow className="bg-slate-50 border-b border-slate-200">
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Mã Đơn / ID</TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Khách Hàng</TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Số Tiền</TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Thanh Toán</TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Trạng Thái</TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Ngày Tạo</TableHead>
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-center">Thao Tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {isLoading && !error ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      </TableCell>
                    </TableRow>
                  ) : error && error.message !== '403' ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-red-500 font-semibold">
                        Không thể tải dữ liệu giao dịch.
                      </TableCell>
                    </TableRow>
                  ) : ordersData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                        No transactions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    ordersData.map((order) => (
                      <TableRow key={order.id} className="hover:bg-slate-50 group">
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <span className="font-semibold text-blue-600 block">{order.orderNumber}</span>
                          <span className="text-xs text-slate-400">ID: {order.id}</span>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-900">{order.customerName}</span>
                            <span className="text-xs text-slate-500">{order.customerPhone}</span>
                            {order.userId && <span className="text-xs text-slate-400">User: {order.userId}</span>}
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <span className="font-bold text-slate-900">{order.grandTotal?.toLocaleString()} VND</span>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-slate-700">{order.paymentMethod || 'N/A'}</span>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(order.status)}
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-slate-600">{new Date(order.createdAt).toLocaleString()}</span>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 focus:outline-none">
                              <span className="material-symbols-outlined">more_horiz</span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-32 rounded-xl">
                              <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2">
                                <span className="material-symbols-outlined text-[1.1rem]">visibility</span>
                                <span className="font-medium">Chi tiết</span>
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

            {/* Pagination Controls */}
            {totalElements > 0 && (
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-500 font-medium">Items per page:</span>
                  <select
                    value={size}
                    onChange={(e) => {
                      setSize(Number(e.target.value));
                      setPage(0);
                    }}
                    className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-sm outline-none"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </div>
                
                <span className="text-sm text-slate-500 font-medium">
                  Hiển thị <strong className="text-slate-900">{page * size + 1}</strong> - <strong className="text-slate-900">{Math.min((page + 1) * size, totalElements)}</strong> of <strong className="text-slate-900">{totalElements}</strong>
                </span>

                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="w-8 h-8 rounded-lg"
                  >
                    <span className="material-symbols-outlined text-sm">chevron_left</span>
                  </Button>
                  
                  <span className="px-3 text-sm font-medium">
                    Trang {page + 1} / {totalPages}
                  </span>

                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={() => setPage(p => p + 1)}
                    disabled={page >= totalPages - 1}
                    className="w-8 h-8 rounded-lg"
                  >
                    <span className="material-symbols-outlined text-sm">chevron_right</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
