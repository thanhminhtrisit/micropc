import React, { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { userApi } from '@/features/account/api/userApi'
import { paymentApi } from '@/features/checkout/api/paymentApi'
import { orderApi } from '@/features/checkout/api/orderApi'
import type { PaymentSchedule } from '@/shared/types/CheckoutType'
import { useVietnamProvinces } from '@/shared/hooks/useVietnamProvinces'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  User, Package, MapPin, Heart, LogOut, Camera,
  Trash2, Pencil, Plus, Eye, Star, CreditCard, Gift, CheckCircle2
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ShippingAddress {
  label: string
  receiverName: string
  phoneNumber: string
  addressLine: string
  ward: string
  district: string
  city: string
  postalCode: string
  isDefault: boolean
}

interface UserProfile {
  id: string
  email: string
  username: string
  firstName: string
  lastName: string
  phoneNumber: string
  dateOfBirth: string
  gender: string
  avatarUrl: string
  shippingAddresses: ShippingAddress[]
  loyaltyPoints: number
  profileCompleted: boolean
  completionPercentage: number
  status: string
  totalOrders: number
  totalSpent: number
  updatedAt: string
}

interface OrderItemSnapshot {
  id: number
  productNameSnapshot: string
  unitPrice: number
  quantity: number
  lineTotal: number
  productVariantId: string
}

interface Order {
  id: number
  orderNumber: string
  createdAt: string
  grandTotal: number
  status: string
  orderItems: OrderItemSnapshot[]
}

const ORDER_STATUS: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PENDING: { label: 'Chờ xác nhận', variant: 'secondary' },
  PROCESSING: { label: 'Đang xử lý', variant: 'default' },
  SHIPPING: { label: 'Đang giao', variant: 'outline' },
  DELIVERED: { label: 'Đã hoàn thành', variant: 'default' },
  CANCELLED: { label: 'Đã hủy', variant: 'destructive' },
}

const AccountPage: React.FC = () => {
  const { isAuthenticated, isLoading, login, logout } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const avatarInputRef = useRef<HTMLInputElement>(null)

  const [activeTab, setActiveTab] = useState<'profile' | 'orders'>('profile')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  
  const [schedules, setSchedules] = useState<PaymentSchedule[]>([])
  const [loadingSchedules, setLoadingSchedules] = useState(false)

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [editProfileData, setEditProfileData] = useState({ firstName: '', lastName: '', phoneNumber: '', dateOfBirth: '' })

  const [isAddressOpen, setIsAddressOpen] = useState(false)
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null)
  const [addressFormData, setAddressFormData] = useState<ShippingAddress>({
    label: 'Nhà riêng', receiverName: '', phoneNumber: '', addressLine: '', ward: '', district: '', city: '', postalCode: '', isDefault: false
  })

  const { provinces, districts, wards, fetchDistricts, fetchWards } = useVietnamProvinces();

  useEffect(() => {
    if (addressFormData.city && provinces.length > 0) {
      const p = provinces.find(x => x.name === addressFormData.city);
      if (p) fetchDistricts(p.code);
    }
  }, [addressFormData.city, provinces, fetchDistricts]);

  useEffect(() => {
    if (addressFormData.district && districts.length > 0) {
      const d = districts.find(x => x.name === addressFormData.district);
      if (d) fetchWards(d.code);
    }
  }, [addressFormData.district, districts, fetchWards]);

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) { login(); return }
    const fetchData = async () => {
      try {
        const profileRes = await userApi.getMe()
        const profileData = await profileRes.json()
        setProfile(profileData.data)
      } catch (err) {
        toast.error('Lỗi tải thông tin cá nhân')
        console.error('Lỗi tải profile:', err)
      }
      try {
        const ordersRes = await orderApi.getMyOrders()
        const ordersData = await ordersRes.json()
        setOrders(Array.isArray(ordersData) ? ordersData : (Array.isArray(ordersData.data) ? ordersData.data : Object.values(ordersData.data ?? {})))
      } catch (err) {
        console.error('Lỗi tải danh sách đơn hàng:', err)
        setOrders([])
      }
      setLoading(false)
    }
    fetchData()
  }, [isAuthenticated, isLoading, login])

  // --- Handlers ---
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await userApi.uploadAvatar(formData)
      const data = await res.json()
      if (res.ok && data.data) { setProfile(data.data); toast.success('Cập nhật ảnh thành công!') }
      else toast.error('Cập nhật ảnh thất bại')
    } catch (err) {
      toast.error('Lỗi hệ thống khi tải ảnh')
      console.error(err)
    }
  }

  const handleAvatarDelete = async () => {
    try {
      const res = await userApi.deleteAvatar()
      if (res.ok) { const d = await res.json(); setProfile(d.data); toast.success('Đã xóa ảnh') }
      else toast.error('Xóa thất bại')
    } catch { toast.error('Lỗi xóa ảnh') }
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await userApi.updateMe(editProfileData)
      const data = await res.json()
      if (res.ok) { setProfile(data.data); toast.success('Đã cập nhật hồ sơ!'); setIsEditProfileOpen(false) }
      else toast.error(data.message || 'Lỗi cập nhật')
    } catch { toast.error('Đã xảy ra lỗi cập nhật!') }
  }

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = editingAddressIndex !== null
        ? await userApi.updateAddress(editingAddressIndex, addressFormData)
        : await userApi.addAddress(addressFormData)
      if (res.ok) { const d = await res.json(); setProfile(d.data); toast.success('Đã lưu địa chỉ!'); setIsAddressOpen(false) }
      else { const d = await res.json(); toast.error(d.message || 'Lỗi lưu địa chỉ') }
    } catch { toast.error('Đã xảy ra lỗi khi lưu địa chỉ!') }
  }

  const handleDeleteAddress = async (index: number) => {
    try {
      const res = await userApi.deleteAddress(index)
      if (res.ok) { const d = await res.json(); setProfile(d.data); toast.success('Đã xóa địa chỉ') }
      else toast.error('Lỗi xóa địa chỉ')
    } catch { toast.error('Đã xảy ra lỗi') }
  }

  const handleSetDefault = async (index: number) => {
    try {
      const res = await userApi.setDefaultAddress(index)
      if (res.ok) { const d = await res.json(); setProfile(d.data); toast.success('Đã chọn mặc định!') }
      else toast.error('Lỗi cập nhật')
    } catch { toast.error('Đã xảy ra lỗi') }
  }

  useEffect(() => {
    if (selectedOrder) {
      const fetchSchedules = async () => {
        try {
          setLoadingSchedules(true)
          const res = await orderApi.getOrderSchedules(selectedOrder.id)
          if (res.ok) {
            const data = await res.json()
            setSchedules(data.data || [])
          } else {
            setSchedules([])
          }
        } catch (error) {
          console.error('Lỗi tải kỳ thanh toán:', error)
          setSchedules([])
        } finally {
          setLoadingSchedules(false)
        }
      }
      fetchSchedules()
    } else {
      setSchedules([])
    }
  }, [selectedOrder])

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

  const openEditProfile = () => {
    if (!profile) return
    setEditProfileData({
      firstName: profile.firstName || '', lastName: profile.lastName || '',
      phoneNumber: profile.phoneNumber || '', dateOfBirth: profile.dateOfBirth?.split('T')[0] || ''
    })
    setIsEditProfileOpen(true)
  }

  const openAddAddress = () => {
    setEditingAddressIndex(null)
    setAddressFormData({ label: 'Nhà riêng', receiverName: '', phoneNumber: '', addressLine: '', ward: '', district: '', city: '', postalCode: '', isDefault: false })
    setIsAddressOpen(true)
  }

  const openEditAddress = (index: number, addr: ShippingAddress) => {
    setEditingAddressIndex(index)
    setAddressFormData(addr)
    setIsAddressOpen(true)
  }

  // --- Utilities ---
  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    try { return new Date(dateStr).toLocaleDateString('vi-VN') } catch { return dateStr }
  }
  const formatCurrency = (amount: number) => amount ? amount.toLocaleString('vi-VN') + 'đ' : '0đ'
  const fullName = profile ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim() : ''
  const initials = fullName ? fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U'

  // --- Loading & Auth guards ---
  if (isLoading || loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <span className="text-muted-foreground">Đang tải thông tin...</span>
    </div>
  )
  if (!isAuthenticated) return null

  // --- Sidebar navigation ---
  const sidebarItems = [
    { id: 'profile', icon: User, label: 'Thông tin tài khoản', href: '#' },
    { id: 'orders', icon: Package, label: 'Đơn hàng của tôi', href: '#' },
    { id: 'address', icon: MapPin, label: 'Sổ địa chỉ', href: '#' },
    { id: 'wishlist', icon: Heart, label: 'Danh sách yêu thích', href: '/wishlist' },
  ]

  return (
    <div className="relative flex flex-col w-full">
      <main className="max-w-[1280px] mx-auto w-full px-4 md:px-10 py-6">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 mb-6 text-sm text-muted-foreground">
          <a className="font-medium hover:text-primary" href="/">Trang chủ</a>
          <span>/</span>
          <a className="font-medium hover:text-primary" href="/account">Tài khoản</a>
          <span>/</span>
          <span className="text-primary font-semibold">
            {activeTab === 'orders' ? 'Đơn hàng của tôi' : 'Thông tin cá nhân'}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full lg:w-72 shrink-0">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Xin chào, {fullName || profile?.username || 'Thành viên'}</CardTitle>
                <CardDescription className="flex items-center gap-1 text-primary">
                  <Star className="size-4" />
                  Điểm thưởng: {profile?.loyaltyPoints || 0}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <nav className="flex flex-col gap-1">
                  {sidebarItems.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => {
                        if (item.href === '#') {
                          e.preventDefault()
                          setActiveTab(item.id as 'profile' | 'orders')
                        }
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === item.id
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      }`}
                    >
                      <item.icon className="size-5" />
                      {item.label}
                    </a>
                  ))}
                  <div className="h-px bg-border my-2" />
                  <button
                    onClick={logout}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors w-full text-left"
                  >
                    <LogOut className="size-5" />
                    Đăng xuất
                  </button>
                </nav>
              </CardContent>
            </Card>
          </aside>

          {/* Main content */}
          <div className="flex-1 flex flex-col gap-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h2 className="text-3xl font-black tracking-tight">Hồ sơ tài khoản</h2>
              {profile?.updatedAt && (
                <p className="text-sm text-muted-foreground">Cập nhật lần cuối: {formatDate(profile.updatedAt)}</p>
              )}
            </div>

            {/* Tab: Profile */}
            {activeTab === 'profile' && (
              <div className="flex flex-col gap-8">
                {/* Profile Card */}
                <Card>
                  <CardContent className="p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center md:items-start">
                    <div className="relative group">
                      <Avatar className="size-32 border-4 border-primary/20">
                        <AvatarImage src={profile?.avatarUrl} alt={fullName} />
                        <AvatarFallback className="text-2xl font-bold bg-muted">{initials}</AvatarFallback>
                      </Avatar>
                      <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                      <Button
                        size="icon" variant="default"
                        className="absolute bottom-0 right-0 rounded-full size-9 shadow-lg border-2 border-background"
                        onClick={() => avatarInputRef.current?.click()}
                      >
                        <Camera className="size-4" />
                      </Button>
                      {profile?.avatarUrl && (
                        <Button
                          size="icon" variant="destructive"
                          className="absolute top-0 right-0 rounded-full size-8 shadow-lg border-2 border-background"
                          onClick={handleAvatarDelete}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                    <div className="flex-1 w-full text-center md:text-left">
                      <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-4 mb-4">
                        <div>
                          <h3 className="text-2xl font-bold">{fullName || profile?.username}</h3>
                          <p className="text-muted-foreground font-medium">{profile?.email}</p>
                        </div>
                        <Button onClick={openEditProfile}>
                          <Pencil className="mr-2 size-4" />
                          Chỉnh sửa hồ sơ
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                          <span className="text-primary text-xl">📞</span>
                          <div className="text-left">
                            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Số điện thoại</p>
                            <p className="text-sm font-semibold">{profile?.phoneNumber || 'Chưa cập nhật'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                          <span className="text-primary text-xl">📅</span>
                          <div className="text-left">
                            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Ngày sinh</p>
                            <p className="text-sm font-semibold">{profile?.dateOfBirth ? formatDate(profile.dateOfBirth) : 'Chưa cập nhật'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Bottom grid: Addresses + Loyalty */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Addresses */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold">Sổ địa chỉ</h3>
                      <Button variant="outline" size="sm" onClick={openAddAddress}>
                        <Plus className="mr-2 size-4" />
                        Thêm
                      </Button>
                    </div>
                    {profile?.shippingAddresses && profile.shippingAddresses.length > 0 ? (
                      <div className="flex flex-col gap-4 max-h-72 overflow-y-auto pr-1">
                        {profile.shippingAddresses.map((addr, idx) => (
                          <Card key={idx} className={cn(
                            "relative group overflow-hidden transition-all duration-300 rounded-2xl",
                            addr.isDefault 
                              ? "bg-blue-50/30 dark:bg-blue-900/10 border-2 border-blue-500 shadow-md" 
                              : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 hover:shadow-md"
                          )}>
                            <CardContent className="p-5 flex flex-col gap-3">
                              <div className="flex justify-between items-start">
                                <div className="flex items-center gap-2.5">
                                  <div className={cn(
                                    "w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                                    addr.isDefault ? "bg-blue-500 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                                  )}>
                                    <MapPin size={18} />
                                  </div>
                                  <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-slate-900 dark:text-white text-base">{addr.label || 'Khác'}</span>
                                      {addr.isDefault && (
                                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 dark:text-blue-300 dark:bg-blue-900/50 px-2 py-0.5 rounded-full">
                                          <CheckCircle2 size={12} /> Mặc định
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-1">
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full" onClick={() => openEditAddress(idx, addr)} title="Sửa">
                                    <Pencil size={15} />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full" onClick={() => handleDeleteAddress(idx)} title="Xóa">
                                    <Trash2 size={15} />
                                  </Button>
                                </div>
                              </div>

                              <div className="pl-11 space-y-1.5 -mt-1">
                                <p className="text-[15px] font-bold text-slate-900 dark:text-slate-100">
                                  {addr.receiverName} <span className="font-normal text-slate-300 mx-1.5">|</span> <span className="font-semibold text-slate-600 dark:text-slate-300">{addr.phoneNumber}</span>
                                </p>
                                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                                  {addr.addressLine}, {addr.ward}, {addr.district}, {addr.city}
                                </p>
                                
                                {!addr.isDefault && (
                                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      className="text-xs h-7 px-3 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition-colors -ml-3" 
                                      onClick={() => handleSetDefault(idx)}
                                    >
                                      Đặt làm mặc định
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-10 gap-4">
                          <p className="text-sm text-muted-foreground">Chưa có địa chỉ nào.</p>
                          <Button onClick={openAddAddress}>
                            <Plus className="mr-2 size-4" />
                            Thêm địa chỉ mới
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Loyalty Points */}
                  <div className="flex flex-col gap-4">
                    <h3 className="text-xl font-bold">Điểm tích luỹ</h3>
                    <Card className="bg-linear-to-br from-primary/5 via-background to-primary/10 relative overflow-hidden">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center">
                            <Gift className="size-7 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Điểm hiện tại</p>
                            <p className="text-3xl font-black text-primary">{profile?.loyaltyPoints || 0} <span className="text-base font-medium text-muted-foreground">pts</span></p>
                          </div>
                        </div>
                        <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/10 mb-3">
                          Đổi điểm lấy mã giảm giá
                        </Button>
                        <Button variant="outline" className="w-full">
                          <CreditCard className="mr-2 size-4" />
                          Thêm phương thức thanh toán
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Orders */}
            {activeTab === 'orders' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">Tất cả đơn hàng</h3>
                </div>
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mã đơn hàng</TableHead>
                        <TableHead>Ngày đặt</TableHead>
                        <TableHead>Tổng tiền</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead className="text-right">Chi tiết</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                            Bạn chưa có đơn hàng nào.
                          </TableCell>
                        </TableRow>
                      ) : (
                        orders.map((order) => {
                          const statusInfo = ORDER_STATUS[order.status] ?? { label: order.status, variant: 'secondary' as const }
                          return (
                            <TableRow key={order.id}>
                              <TableCell className="font-bold text-primary">#{order.orderNumber ?? String(order.id).slice(0, 8).toUpperCase()}</TableCell>
                              <TableCell>{formatDate(order.createdAt)}</TableCell>
                              <TableCell className="font-bold">{formatCurrency(order.grandTotal)}</TableCell>
                              <TableCell>
                                <Button variant={statusInfo.variant} size="sm" className="pointer-events-none text-xs h-auto py-0.5 px-2">
                                  {statusInfo.label}
                                </Button>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(order)}>
                                  <Eye className="size-4 text-muted-foreground hover:text-foreground" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          )
                        })
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center justify-between mt-2">
              Chitiết đơn hàng #{selectedOrder?.orderNumber ?? selectedOrder?.id}
            </DialogTitle>
            <DialogDescription>
              Đặt lúc: {selectedOrder ? formatDate(selectedOrder.createdAt) : ''}
              <br />
              Trạng thái: <strong className="text-foreground">{selectedOrder && (ORDER_STATUS[selectedOrder.status]?.label ?? selectedOrder.status)}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 mt-2">
            <h4 className="font-bold text-base border-b pb-2">Sản phẩm</h4>
            <div className="flex flex-col gap-3">
              {selectedOrder?.orderItems?.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3 bg-muted/30 rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.productNameSnapshot}</p>
                    <p className="text-xs text-muted-foreground">Phân loại: {item.productVariantId || 'Mặc định'}</p>
                  </div>
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-1">
                    <span className="text-sm font-semibold">{formatCurrency(item.unitPrice)}</span>
                    <span className="text-xs text-muted-foreground">SL: {item.quantity}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-4 mt-2 border-t">
              <div className="flex flex-col gap-1.5 w-full sm:w-1/2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tổng phụ</span>
                  <span>{formatCurrency(selectedOrder?.grandTotal ?? 0)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 mt-2 border-t">
                  <span>Thành tiền</span>
                  <span className="text-primary">{formatCurrency(selectedOrder?.grandTotal ?? 0)}</span>
                </div>
              </div>
            </div>

            {/* Render Timeline Trả góp */}
            {loadingSchedules ? (
              <div className="py-4 text-center text-sm text-muted-foreground">Đang tải lịch thanh toán...</div>
            ) : schedules.length > 0 ? (
              <div className="mt-4 pt-4 border-t">
                <h4 className="font-bold text-base mb-4">Tiến độ trả góp</h4>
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
                        
                        <div className="p-4 rounded-xl border bg-card shadow-sm transition-all hover:shadow-md">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                            <span className="font-bold text-primary text-base">{formatCurrency(schedule.amount)}</span>
                            <span className="text-xs font-medium px-2 py-1 rounded-md bg-muted/50">
                              Hạn chót: {formatDate(schedule.dueDate)}
                            </span>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3">
                            <span className={`text-xs font-bold uppercase tracking-wider ${isPaid ? 'text-green-600' : isOverdue ? 'text-red-600' : 'text-orange-500'}`}>
                              {schedule.status === 'PAID' ? 'Đã thu tiền' : schedule.status === 'OVERDUE' ? 'Quá hạn' : 'Chưa thanh toán'}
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
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Profile Dialog */}
      <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa hồ sơ</DialogTitle>
            <DialogDescription>Cập nhật thông tin cá nhân của bạn.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleProfileUpdate} className="flex flex-col gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="firstName">Tên</Label>
                <Input id="firstName" required value={editProfileData.firstName} onChange={(e) => setEditProfileData(p => ({ ...p, firstName: e.target.value }))} placeholder="VD: Hùng" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="lastName">Họ</Label>
                <Input id="lastName" required value={editProfileData.lastName} onChange={(e) => setEditProfileData(p => ({ ...p, lastName: e.target.value }))} placeholder="VD: Nguyễn" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="phone">Số điện thoại</Label>
              <Input id="phone" type="tel" required value={editProfileData.phoneNumber} onChange={(e) => setEditProfileData(p => ({ ...p, phoneNumber: e.target.value }))} placeholder="0912345678" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="dob">Ngày sinh</Label>
              <Input id="dob" type="date" value={editProfileData.dateOfBirth} onChange={(e) => setEditProfileData(p => ({ ...p, dateOfBirth: e.target.value }))} />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsEditProfileOpen(false)}>Hủy</Button>
              <Button type="submit">Lưu thay đổi</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Address Add/Edit Dialog */}
      <Dialog open={isAddressOpen} onOpenChange={setIsAddressOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingAddressIndex !== null ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới'}</DialogTitle>
            <DialogDescription>Nhập thông tin địa chỉ giao hàng.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddressSubmit} className="flex flex-col gap-5 px-1 py-4 max-h-[70vh] overflow-y-auto overflow-x-hidden">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="receiverName">Người nhận</Label>
                <Input id="receiverName" required value={addressFormData.receiverName} onChange={(e) => setAddressFormData(p => ({ ...p, receiverName: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="addrPhone">Số điện thoại</Label>
                <Input id="addrPhone" type="tel" required value={addressFormData.phoneNumber} onChange={(e) => setAddressFormData(p => ({ ...p, phoneNumber: e.target.value }))} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Loại địa chỉ</Label>
              <Select value={addressFormData.label} onValueChange={(v) => setAddressFormData(p => ({ ...p, label: v || '' }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nhà riêng">Nhà riêng</SelectItem>
                  <SelectItem value="Công ty">Công ty</SelectItem>
                  <SelectItem value="Khác">Khác</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="addressLine">Số nhà / Đường</Label>
              <Input id="addressLine" required value={addressFormData.addressLine} onChange={(e) => setAddressFormData(p => ({ ...p, addressLine: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Tỉnh/Thành</Label>
                <Select value={addressFormData.city || undefined} onValueChange={(v) => {
                  setAddressFormData(p => ({ ...p, city: v || '', district: '', ward: '' }))
                  const prov = provinces.find(p => p.name === v);
                  fetchDistricts(prov ? prov.code : null);
                }} required>
                  <SelectTrigger><SelectValue placeholder="Chọn Tỉnh/Thành" /></SelectTrigger>
                  <SelectContent>
                    {provinces.map(p => <SelectItem key={p.code} value={p.name}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Quận/Huyện</Label>
                <Select value={addressFormData.district || undefined} onValueChange={(v) => {
                  setAddressFormData(p => ({ ...p, district: v || '', ward: '' }))
                  const dist = districts.find(d => d.name === v);
                  fetchWards(dist ? dist.code : null);
                }} disabled={!addressFormData.city || districts.length === 0} required>
                  <SelectTrigger><SelectValue placeholder="Chọn Q/Huyện" /></SelectTrigger>
                  <SelectContent>
                    {districts.map(d => <SelectItem key={d.code} value={d.name}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Phường/Xã</Label>
                <Select value={addressFormData.ward || undefined} onValueChange={(v) => setAddressFormData(p => ({ ...p, ward: v || '' }))} disabled={!addressFormData.district || wards.length === 0} required>
                  <SelectTrigger><SelectValue placeholder="Chọn P/Xã" /></SelectTrigger>
                  <SelectContent>
                    {wards.map(w => <SelectItem key={w.code} value={w.name}>{w.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsAddressOpen(false)}>Hủy</Button>
              <Button type="submit">Lưu địa chỉ</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AccountPage
