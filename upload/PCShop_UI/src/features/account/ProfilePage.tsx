import React, { useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { userApi } from '@/features/account/api/userApi'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Camera, Trash2, Pencil } from 'lucide-react'
import type { AccountContextType } from './AccountLayout'

const ProfilePage: React.FC = () => {
  const { profile, setProfile } = useOutletContext<AccountContextType>()
  const avatarInputRef = useRef<HTMLInputElement>(null)

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [editProfileData, setEditProfileData] = useState({ firstName: '', lastName: '', phoneNumber: '', dateOfBirth: '' })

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

  const openEditProfile = () => {
    if (!profile) return
    setEditProfileData({
      firstName: profile.firstName || '', lastName: profile.lastName || '',
      phoneNumber: profile.phoneNumber || '', dateOfBirth: profile.dateOfBirth?.split('T')[0] || ''
    })
    setIsEditProfileOpen(true)
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    try { return new Date(dateStr).toLocaleDateString('vi-VN') } catch { return dateStr }
  }
  const fullName = profile ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim() : ''
  const initials = fullName ? fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U'

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-3xl font-black tracking-tight">Hồ sơ tài khoản</h2>
        {profile?.updatedAt && (
          <p className="text-sm text-muted-foreground">Cập nhật lần cuối: {formatDate(profile.updatedAt)}</p>
        )}
      </div>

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
    </div>
  )
}

export default ProfilePage
