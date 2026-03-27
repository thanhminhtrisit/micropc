import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderApi } from '@/features/checkout/api/orderApi';
import { productService } from '@/features/catalog/services/ProductService';
import type { OrderDashboardStatsResponse, ProductDashboardStatsResponse } from '@/shared/types/DashboardType';
import type { OrderHistoryResponse } from '@/shared/types/CheckoutType';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const MOCK_REVENUE_DATA = [
  { name: "01/10", total: 12000000 },
  { name: "02/10", total: 18000000 },
  { name: "03/10", total: 15500000 },
  { name: "04/10", total: 22000000 },
  { name: "05/10", total: 28000000 },
  { name: "06/10", total: 24000000 },
  { name: "07/10", total: 32000000 },
];

const MOCK_ORDER_STATUS = [
  { name: "Thành Công", value: 145 },
  { name: "Đã Hủy", value: 12 },
  { name: "Đang Chờ", value: 34 },
  { name: "Hoàn Trả", value: 5 },
];

const MOCK_TOP_PRODUCTS = [
  { name: 'Laptop Gaming ASUS ROG', revenue: '125,480,000đ', sold: 45 },
  { name: 'Bàn phím cơ Keychron K8', revenue: '22,350,000đ', sold: 110 },
  { name: 'Chuột Logitech G Pro X', revenue: '18,720,000đ', sold: 95 },
  { name: 'Màn hình Dell UltraSharp', revenue: '115,600,000đ', sold: 20 },
  { name: 'Tai nghe Razer Barracuda', revenue: '12,850,000đ', sold: 70 },
];

const AnalyticPage: React.FC = () => {
  const { data: orderStatsRes } = useQuery({
    queryKey: ['orderDashboardStats'],
    queryFn: async () => {
      const res = await orderApi.getOrderDashboardStats();
      return res.json();
    }
  });

  const { data: productStatsRes } = useQuery({
    queryKey: ['productDashboardStats'],
    queryFn: async () => {
      const res = await productService.getDashboardStats();
      return res.data || res;
    }
  });

  const { data: recentOrdersRes } = useQuery({
    queryKey: ['recentOrders'],
    queryFn: async () => {
      const res = await orderApi.getAdminOrderHistory({ page: 0, size: 5 });
      return res.json();
    }
  });

  const orderStats: OrderDashboardStatsResponse | undefined = orderStatsRes;
  const productStats = productStatsRes as unknown as ProductDashboardStatsResponse | undefined;
  const recentOrders: OrderHistoryResponse[] = recentOrdersRes?.content || [];

  const renderTrend = (trend?: string, percentage?: number) => {
    if (!trend || trend === 'neutral' || !percentage) return null;
    const isUp = trend === 'up';
    return (
      <div className={`flex items-center gap-2 mt-4 text-sm`}>
        <span className={`flex items-center font-medium px-2 py-0.5 rounded ${isUp ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'text-rose-600 bg-red-50 dark:bg-red-900/20'}`}>
          <span className="material-symbols-outlined text-[1rem]">
            {isUp ? 'trending_up' : 'trending_down'}
          </span> 
          {isUp ? '+' : '-'}{percentage}%
        </span>
        <span className="text-slate-400">so với tháng trước</span>
      </div>
    );
  };

  return (
    <div className="flex-1 w-full min-h-screen font-sans flex flex-col pt-6 px-6 sm:px-8 pb-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Bảng Điều Khiển Tổng Quan</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Theo dõi doanh thu, đánh giá hiệu suất đơn hàng và sản phẩm.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Tổng Doanh Thu</h3>
            <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
              {orderStats?.totalRevenue?.value ? `${orderStats.totalRevenue.value.toLocaleString()}đ` : '0đ'}
            </div>
          </div>
          {renderTrend(orderStats?.totalRevenue?.trend, orderStats?.totalRevenue?.percentageChange)}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Tổng Số Đơn</h3>
            <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
              {orderStats?.totalOrders?.value || 0}
            </div>
          </div>
          {renderTrend(orderStats?.totalOrders?.trend, orderStats?.totalOrders?.percentageChange)}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Đang Chờ & Xử Lý</h3>
            <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
              {orderStats?.pendingAndProcessing?.value || 0}
            </div>
          </div>
          {renderTrend(orderStats?.pendingAndProcessing?.trend, orderStats?.pendingAndProcessing?.percentageChange)}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Đã Giao Hôm Nay</h3>
            <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
              {orderStats?.deliveredToday?.value || 0} <span className="text-lg text-slate-400 font-normal">/ {orderStats?.deliveredToday?.target || 0}</span>
            </div>
          </div>
          {renderTrend(orderStats?.deliveredToday?.trend, orderStats?.deliveredToday?.percentageChange)}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Kho Hàng</h3>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">Tổng Sản Phẩm:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{productStats?.totalProducts || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-emerald-600">Còn Hàng:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{productStats?.inStock || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-amber-500">Sắp Hết:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{productStats?.lowStock || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-red-500">Hết Hàng:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{productStats?.outOfStock || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Doanh Thu Trong Tuần (VNĐ)</h3>
          <div className="w-full h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_REVENUE_DATA} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  dy={10} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  tickFormatter={(value) => `${(value / 1000000)}M`}
                  dx={-10}
                />
                <Tooltip 
                  formatter={(value: number) => [`${value.toLocaleString()} đ`, 'Doanh thu']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Trạng Thái Đơn Hàng</h3>
          <div className="w-full h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_ORDER_STATUS} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} />
                <Tooltip 
                  formatter={(value: number) => [value, 'Số lượng']}
                  cursor={{ fill: 'rgba(226, 232, 240, 0.4)' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800/80">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Top 5 Sản Phẩm Bán Chạy</h3>
          </div>
          <div className="p-0 overflow-x-auto flex-1">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-50">
                  <TableHead className="text-slate-500 font-semibold px-6 py-4 rounded-tl-xl whitespace-nowrap">Tên Sản Phẩm</TableHead>
                  <TableHead className="text-slate-500 font-semibold px-6 py-4 whitespace-nowrap">Đã Bán</TableHead>
                  <TableHead className="text-slate-500 font-semibold px-6 py-4 text-right rounded-tr-xl whitespace-nowrap">Doanh Thu</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_TOP_PRODUCTS.map((product, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="px-6 py-4 font-medium text-slate-900 dark:text-white">{product.name}</TableCell>
                    <TableCell className="px-6 py-4 text-slate-600 dark:text-slate-300">{product.sold}</TableCell>
                    <TableCell className="px-6 py-4 text-slate-900 dark:text-white font-semibold text-right">{product.revenue}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Đơn Hàng Gần Đây</h3>
          </div>
          <div className="p-0 overflow-x-auto flex-1">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 dark:bg-slate-900/40">
                  <TableHead className="text-slate-500 font-semibold px-6 py-4 rounded-tl-xl whitespace-nowrap">Mã Đơn</TableHead>
                  <TableHead className="text-slate-500 font-semibold px-6 py-4 whitespace-nowrap">Khách Hàng</TableHead>
                  <TableHead className="text-slate-500 font-semibold px-6 py-4 text-right whitespace-nowrap">Tổng Tiền</TableHead>
                  <TableHead className="text-slate-500 font-semibold px-6 py-4 rounded-tr-xl whitespace-nowrap">Trạng Thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="px-6 py-4 font-medium text-blue-600 cursor-pointer hover:underline">{order.orderNumber}</TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900 dark:text-white">{order.customerName || order.customerPhone}</span>
                        <span className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-900 dark:text-white font-semibold text-right">
                      {order.grandTotal?.toLocaleString()}đ
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      {order.status === 'DELIVERED' || order.status === 'Hoàn Thành' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">Hoàn Thành</span>
                      ) : order.status === 'CANCELLED' || order.status === 'Đã Hủy' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-800 border border-red-200">Đã Hủy</span>
                      ) : order.status === 'SHIPPED' ? (
                         <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">Đã Giao</span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">Đang Xử Lý</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {recentOrders.length === 0 && (
                  <TableRow>
                     <TableCell colSpan={4} className="text-center py-6 text-slate-500">Không có đơn hàng nào.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AnalyticPage;