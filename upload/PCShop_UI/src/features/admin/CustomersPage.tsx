import React, { useEffect, useState } from 'react'
import { adminApi } from './api/adminApi'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Customer = {
  name: string
  location: string
  orders: number
  spent: string
  status: 'Active' | 'Inactive'
}

interface ApiUser {
  id: string
  firstName: string
  lastName: string
  shippingAddresses?: { city?: string }[]
  totalOrders?: number
  totalSpent?: number
  status?: string
}

function mapUser(user: ApiUser): Customer {
  return {
    name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || 'N/A',
    location: user.shippingAddresses?.[0]?.city ?? 'N/A',
    orders: user.totalOrders ?? 0,
    spent: `${(user.totalSpent ?? 0).toLocaleString('vi-VN')}đ`,
    status: user.status === 'ACTIVE' ? 'Active' : 'Inactive',
  }
}

export default function CustomersPage(): React.ReactElement {
  const [query, setQuery] = useState<string>('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch tất cả customers khi load trang
  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await adminApi.getUsers(0, 20)
        const data = await res.json()
        const users: ApiUser[] = data.data?.content ?? data.data ?? []
        setCustomers(users.map(mapUser))
      } catch (err) {
        console.error(err)
        setError('Không thể tải danh sách khách hàng')
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  // Debounce search 300ms
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoading(true)
        setError(null)
        if (query.trim()) {
          const res = await adminApi.searchUsers(query.trim())
          const data = await res.json()
          const users: ApiUser[] = data.data?.content ?? data.data ?? []
          setCustomers(users.map(mapUser))
        } else {
          const res = await adminApi.getUsers(0, 20)
          const data = await res.json()
          const users: ApiUser[] = data.data?.content ?? data.data ?? []
          setCustomers(users.map(mapUser))
        }
      } catch (err) {
        console.error(err)
        setError('Lỗi tìm kiếm')
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <div className="p-8 w-full max-w-screen-xl mx-auto">

      <div className="flex flex-wrap justify-between gap-3 p-4">
        <p className="text-slate-900 dark:text-white text-3xl font-bold">
          Khách Hàng
        </p>

        <Button variant="outline" className="flex items-center justify-center rounded-lg px-4 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm font-medium">
          Thêm khách hàng
        </Button>
      </div>

      <div className="px-4 py-3">
        <label className="flex flex-col w-full">
          <div className="flex w-full items-stretch rounded-lg">

            <div className="text-slate-600 dark:text-slate-400 flex items-center pl-4 bg-white dark:bg-slate-900 rounded-l-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 256 256">
                <path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z" />
              </svg>
            </div>

            <Input
              placeholder="Tìm kiếm khách hàng..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="flex-1 bg-white dark:bg-slate-900 border-none rounded-r-lg rounded-l-none text-slate-900 dark:text-white focus-visible:ring-0 focus-visible:outline-none"
            />

          </div>
        </label>
      </div>

      <div className="px-4 py-3">

        <div className="overflow-x-auto rounded-lg border border-[#3b4754]">

          <Table className="w-full table-auto">
            <TableHeader>
              <TableRow>
                <TableHead className="px-4 py-3 text-left text-sm font-medium text-slate-900 dark:text-white">Tên</TableHead>
                <TableHead className="px-4 py-3 text-left text-sm font-medium text-slate-900 dark:text-white">Địa Chỉ</TableHead>
                <TableHead className="px-4 py-3 text-left text-sm font-medium text-slate-900 dark:text-white">Đơn Hàng</TableHead>
                <TableHead className="px-4 py-3 text-left text-sm font-medium text-slate-900 dark:text-white">Tổng Chi Tiêu</TableHead>
                <TableHead className="px-4 py-3 text-left text-sm font-medium text-slate-900 dark:text-white">Trạng Thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    Đang tải...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={5} className="px-4 py-8 text-center text-sm text-red-500">
                    {error}
                  </TableCell>
                </TableRow>
              ) : customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    Không tìm thấy khách hàng nào
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((c, i) => (
                  <TableRow key={i} className="border-t border-[#3b4754]">
                    <TableCell className="px-4 py-3 text-sm text-slate-900 dark:text-white">
                      {c.name}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                      {c.location}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                      {c.orders}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                      {c.spent}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <span
                        className={`inline-flex items-center justify-center rounded-lg px-3 py-1 text-sm font-medium
                        ${c.status === 'Active'
                          ? 'bg-[#CBF3BB] text-emerald-900'
                          : 'bg-[#FFCDD2] text-red-900'
                        }`}
                      >
                        {c.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

        </div>

      </div>

    </div>
  )
}
