import React, { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { userApi } from '@/features/account/api/userApi'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MapPin, Plus, Pencil, Trash2, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AccountContextType } from './AccountLayout'
import type { ShippingAddress } from './types'
import { useVietnamProvinces } from '@/shared/hooks/useVietnamProvinces'

const AddressesPage: React.FC = () => {
  const { profile, setProfile } = useOutletContext<AccountContextType>()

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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between mt-2 mb-4">
        <h2 className="text-3xl font-black tracking-tight">Sổ địa chỉ</h2>
        <Button onClick={openAddAddress}>
          <Plus className="mr-2 size-4" />
          Thêm địa chỉ mới
        </Button>
      </div>

      {profile?.shippingAddresses && profile.shippingAddresses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <p className="text-sm text-muted-foreground">Bạn chưa lưu địa chỉ nào.</p>
            <Button onClick={openAddAddress}>
              <Plus className="mr-2 size-4" />
              Thêm địa chỉ đầu tiên
            </Button>
          </CardContent>
        </Card>
      )}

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

export default AddressesPage
