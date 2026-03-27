import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Landmark, Truck, CreditCard, ChevronRight, Plus, MapPin } from 'lucide-react'
import { useShop } from '../../contexts/ShopContext'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { userApi } from '@/features/account/api/userApi'

import type { ShippingAddress } from '@/features/account/types'
import type { CheckoutInput, InstallmentPlan, PaymentType, VnpayMode, InstallmentPlanConfig } from '../../shared/types/CheckoutType.ts'
import { toast } from 'sonner'
import { checkout } from './services/CheckoutService.ts'
import { paymentApi } from './api/paymentApi.ts'

export const CheckoutPage: React.FC = () => {
  const { cartItems } = useShop()
  const { user } = useAuth()

  const [paymentType, setPaymentType] = useState<string>('bank-transfer')
  const [vnpayMode, setVnpayMode] = useState<string>('one-time')
  const [installmentPlan, setInstallmentPlan] = useState<string>('')

  const [name, setName] = useState(user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : '')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [phone, setPhone] = useState((user as Record<string, any>)?.phoneNumber || '')
  const [address, setAddress] = useState('')

  const [loading, setLoading] = useState(false)
  
  const [installmentPlans, setInstallmentPlans] = useState<InstallmentPlanConfig[]>([])

  const [shippingAddresses, setShippingAddresses] = useState<ShippingAddress[]>([])
  const [selectedAddressIndex, setSelectedAddressIndex] = useState<number | null>(null)
  const [isAddressOpen, setIsAddressOpen] = useState(false)
  const [addressFormData, setAddressFormData] = useState<ShippingAddress>({
    label: 'Nhà riêng', receiverName: '', phoneNumber: '', addressLine: '', ward: '', district: '', city: '', postalCode: '', isDefault: false
  })

  React.useEffect(() => {
    if (user) {
      userApi.getMe()
        .then(res => res.json())
        .then(data => {
          const addrs = data.data?.shippingAddresses || []
          setShippingAddresses(addrs)
          const defaultIdx = addrs.findIndex((a: ShippingAddress) => a.isDefault)
          setSelectedAddressIndex(defaultIdx >= 0 ? defaultIdx : (addrs.length > 0 ? 0 : null))
        })
        .catch(err => console.error('Failed to load profile', err))
    }
  }, [user])

  React.useEffect(() => {
    paymentApi.getInstallmentPlans()
      .then(res => res.json())
      .then(data => {
        if (data.data && Array.isArray(data.data)) {
          setInstallmentPlans(data.data.filter((p: InstallmentPlanConfig) => p.isActive))
        } else if (Array.isArray(data)) {
          setInstallmentPlans(data.filter((p: InstallmentPlanConfig) => p.isActive))
        }
      })
      .catch(err => console.error('Failed to load installment plans', err))
  }, [])

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      const res = await userApi.addAddress(addressFormData)
      if (res.ok) {
        const d = await res.json()
        const newAddrs = d.data?.shippingAddresses || []
        setShippingAddresses(newAddrs)
        setSelectedAddressIndex(newAddrs.length - 1)
        toast.success('Đã thêm địa chỉ giao hàng!')
        setIsAddressOpen(false)
      } else {
        const d = await res.json()
        toast.error(d.message || 'Lỗi lưu địa chỉ')
      }
    } catch {
      toast.error('Đã xảy ra lỗi khi lưu địa chỉ!')
    } finally {
      setLoading(false)
    }
  }

  const openAddAddress = () => {
    setAddressFormData({ label: 'Nhà riêng', receiverName: '', phoneNumber: '', addressLine: '', ward: '', district: '', city: '', postalCode: '', isDefault: false })
    setIsAddressOpen(true)
  }

  const subtotal = cartItems.reduce((s, item) => s + item.product.price * item.quantity, 0)
  const isVnpay = paymentType === 'vnpay'
  const isInstallment = isVnpay && vnpayMode === 'installment'

  const handleCheckout = async () => {
    let finalName = name
    let finalPhone = phone
    let finalAddress = address
    
    if (user) {
      if (selectedAddressIndex === null || !shippingAddresses[selectedAddressIndex]) {
        return toast.error('Vui lòng chọn hoặc thêm địa chỉ giao hàng')
      }
      const addr = shippingAddresses[selectedAddressIndex]
      finalName = addr.receiverName
      finalPhone = addr.phoneNumber
      finalAddress = `${addr.addressLine}, ${addr.ward}, ${addr.district}, ${addr.city}`
    }

    if (!finalName || !finalPhone || !finalAddress) return toast.error('Vui lòng nhập đầy đủ thông tin giao hàng')
    if (!cartItems.length) return toast.error('Giỏ hàng trống')
    if (isInstallment && !installmentPlan) return toast.error('Vui lòng chọn gói trả góp')

    try {
      setLoading(true)
      const payload: CheckoutInput = {
        customerName: finalName,
        customerPhone: finalPhone,
        shippingAddress: finalAddress,
        promotionId: null, // Hardcode null for now, can implement later
        shippingFee: 0, // Hardcode 0 or implement calculation
        paymentType: paymentType as PaymentType,
        vnpayMode: vnpayMode as VnpayMode,
        installmentPlan: installmentPlan as InstallmentPlan
      }

      const result = await checkout(payload)

      if (result.type === 'COD') {
        toast.success('Đặt hàng thành công! Vui lòng thanh toán khi nhận hàng.')
        window.location.href = '/account'
      } else if (result.type === 'BANK_TRANSFER') {
        toast.success('Đặt hàng thành công! Vui lòng chuyển khoản theo hướng dẫn.')
        window.location.href = '/account'
      } else if (result.type === 'VNPAY') {
        window.location.href = result.paymentUrl
      }
    } catch (err: unknown) {
      const error = err as Error
      if (error.message && error.message.startsWith('ORDER_CREATED_BUT_PAYMENT_FAILED')) {
        toast.warning('Đơn hàng đã lưu nhưng lỗi VNPay. Vui lòng thanh toán lại sau.')
        window.location.href = '/account'
      } else {
        toast.error('Thanh toán thất bại, vui lòng thử lại sau.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="max-w-[1280px] mx-auto px-4 lg:px-10 py-8">
      <div className="flex items-center gap-2 mb-6 text-sm text-muted-foreground">
        <a className="hover:text-primary" href="/cart">Giỏ hàng</a>
        <ChevronRight className="size-4" />
        <span className="font-semibold text-foreground">Thanh toán</span>
      </div>

      <h1 className="text-3xl font-black tracking-tight mb-8">Thanh toán đơn hàng</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xl">Thông tin người nhận</CardTitle>
              {user && (
                <Button variant="outline" size="sm" onClick={openAddAddress} className="h-8">
                  <Plus className="size-4 mr-1" /> Thêm địa chỉ mới
                </Button>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-4 mt-2">
              {user ? (
                shippingAddresses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {shippingAddresses.map((addr, idx) => (
                      <div 
                        key={idx} 
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedAddressIndex === idx ? 'border-primary ring-1 ring-primary bg-primary/5' : 'hover:border-primary/50 bg-card'}`}
                        onClick={() => setSelectedAddressIndex(idx)}
                      >
                         <div className="font-bold flex items-center justify-between mb-1">
                           <span className="flex items-center text-primary"><MapPin className="size-4 mr-1" /> {addr.label || 'Khác'}</span>
                           {addr.isDefault && <span className="text-[10px] uppercase bg-secondary px-2 py-0.5 rounded text-foreground">Mặc định</span>}
                         </div>
                         <p className="text-sm font-semibold">{addr.receiverName} - {addr.phoneNumber}</p>
                         <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{addr.addressLine}, {addr.ward}, {addr.district}, {addr.city}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center border-2 border-dashed rounded-xl bg-slate-50 dark:bg-slate-900/50">
                    <p className="text-muted-foreground mb-4">Bạn chưa có địa chỉ giao hàng nào được lưu.</p>
                    <Button onClick={openAddAddress} variant="default"><Plus className="size-4 mr-2" /> Thêm địa chỉ mới</Button>
                  </div>
                )
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Họ và tên</Label>
                      <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nhập họ và tên..." />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Số điện thoại</Label>
                      <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Nhập số điện thoại..." />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Địa chỉ giao hàng</Label>
                    <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Nhập địa chỉ đầy đủ (Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành)" />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Phương thức thanh toán</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <div
                  className={`flex items-center space-x-3 border p-4 rounded-lg transition-colors cursor-pointer ${paymentType === 'bank-transfer' ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                  onClick={() => setPaymentType('bank-transfer')}
                >
                  <div className={`size-4 rounded-full border flex items-center justify-center ${paymentType === 'bank-transfer' ? 'border-primary' : 'border-muted-foreground'}`}>
                    {paymentType === 'bank-transfer' && <div className="size-2.5 rounded-full bg-primary" />}
                  </div>
                  <div className="flex items-center gap-2 w-full text-base font-medium">
                    <Landmark className="size-5 text-blue-600" /> Chuyển khoản ngân hàng
                  </div>
                </div>
                <div
                  className={`flex items-center space-x-3 border p-4 rounded-lg transition-colors cursor-pointer ${paymentType === 'vnpay' ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                  onClick={() => setPaymentType('vnpay')}
                >
                  <div className={`size-4 rounded-full border flex items-center justify-center ${paymentType === 'vnpay' ? 'border-primary' : 'border-muted-foreground'}`}>
                    {paymentType === 'vnpay' && <div className="size-2.5 rounded-full bg-primary" />}
                  </div>
                  <div className="flex items-center gap-2 w-full text-base font-medium">
                    <CreditCard className="size-5 text-teal-600" /> Thanh toán qua VNPAY
                  </div>
                </div>
                <div
                  className={`flex items-center space-x-3 border p-4 rounded-lg transition-colors cursor-pointer ${paymentType === 'cod' ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                  onClick={() => setPaymentType('cod')}
                >
                  <div className={`size-4 rounded-full border flex items-center justify-center ${paymentType === 'cod' ? 'border-primary' : 'border-muted-foreground'}`}>
                    {paymentType === 'cod' && <div className="size-2.5 rounded-full bg-primary" />}
                  </div>
                  <div className="flex items-center gap-2 w-full text-base font-medium">
                    <Truck className="size-5 text-orange-600" /> Thanh toán khi nhận hàng (COD)
                  </div>
                </div>
              </div>

              {isVnpay && (
                <div className="bg-muted p-4 rounded-lg flex flex-col gap-4 animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-2">
                    <Label>Hình thức thanh toán VNPAY</Label>
                    <Select value={vnpayMode} onValueChange={(v) => { setVnpayMode(v || ''); setInstallmentPlan(''); }}>
                      <SelectTrigger className="bg-background">
                        {vnpayMode === 'one-time' ? <span>Thanh toán một lần</span> : vnpayMode === 'installment' ? <span>Trả góp</span> : <SelectValue placeholder="Chọn hình thức" />}
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="one-time">Thanh toán một lần</SelectItem>
                        <SelectItem value="installment">Trả góp</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {isInstallment && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                      <Label>Gói trả góp</Label>
                      <Select value={installmentPlan} onValueChange={(v) => setInstallmentPlan(v || '')}>
                        <SelectTrigger className="bg-background break-words" style={{ height: 'auto', minHeight: '40px' }}>
                          {installmentPlan ? (
                            <span className="truncate">{installmentPlans.find(p => p.term.toString() === installmentPlan)?.name || `${installmentPlan} Tháng (Qua thẻ tín dụng)`}</span>
                          ) : (
                            <SelectValue placeholder="Chọn gói trả góp" />
                          )}
                        </SelectTrigger>
                        <SelectContent>
                          {installmentPlans.length > 0 ? (
                            installmentPlans.map((plan) => (
                              <SelectItem key={plan.id} value={plan.term.toString()}>
                                <span className="font-semibold">{plan.name}</span> - Kỳ hạn {plan.term} tháng {plan.interestRate === 0 ? '(Miễn lãi)' : `(${plan.interestRate}%) - ${plan.provider}`}
                              </SelectItem>
                            ))
                          ) : (
                            <>
                              <SelectItem value="3">3 Tháng (Qua thẻ tín dụng)</SelectItem>
                              <SelectItem value="6">6 Tháng (Qua thẻ tín dụng)</SelectItem>
                              <SelectItem value="12">12 Tháng (Qua thẻ tín dụng)</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4 sticky top-24">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Đơn hàng của bạn</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-2">
                {cartItems.map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="size-16 shrink-0 bg-muted rounded border bg-cover bg-center" style={{ backgroundImage: `url('${item.product.thumbnail?.url || item.product.thumbnailUrl}')` }} />
                    <div className="flex-1 flex flex-col justify-center min-w-0">
                      <p className="text-sm font-bold truncate">{item.product.name}</p>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-muted-foreground">SL: {item.quantity}</span>
                        <span className="font-bold text-sm text-primary">{(item.product.price * item.quantity).toLocaleString('vi-VN')}₫</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t flex flex-col gap-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Tạm tính</span>
                  <span className="font-medium text-foreground">{subtotal.toLocaleString('vi-VN')}₫</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Phí vận chuyển</span>
                  <span className="text-green-600 font-medium">Miễn phí</span>
                </div>
                <div className="pt-4 border-t flex justify-between items-center mt-2">
                  <span className="text-lg font-bold">Tổng cộng</span>
                  <span className="text-2xl font-black text-primary">{subtotal.toLocaleString('vi-VN')}₫</span>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                disabled={loading || cartItems.length === 0}
                size="lg"
                className="w-full font-bold text-base mt-4"
              >
                {loading ? 'Đang xử lý...' : 'Đặt hàng ngay'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isAddressOpen} onOpenChange={setIsAddressOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Thêm địa chỉ giao hàng</DialogTitle>
            <DialogDescription>Nhập thông tin nhận hàng để lưu vào sổ địa chỉ.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddressSubmit} className="flex flex-col gap-4 py-4 max-h-[65vh] overflow-y-auto">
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
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="city">Tỉnh/Thành</Label>
                <Input id="city" required value={addressFormData.city} onChange={(e) => setAddressFormData(p => ({ ...p, city: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="district">Quận/Huyện</Label>
                <Input id="district" required value={addressFormData.district} onChange={(e) => setAddressFormData(p => ({ ...p, district: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="ward">Phường/Xã</Label>
                <Input id="ward" required value={addressFormData.ward} onChange={(e) => setAddressFormData(p => ({ ...p, ward: e.target.value }))} />
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsAddressOpen(false)}>Hủy</Button>
              <Button type="submit" disabled={loading}>{loading ? 'Đang lưu...' : 'Lưu địa chỉ'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  )
}

export default CheckoutPage