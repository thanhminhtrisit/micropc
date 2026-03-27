import React, { useEffect, useState } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { userApi } from '@/features/account/api/userApi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { User, Package, MapPin, LogOut, Star, Monitor } from 'lucide-react'
import type { UserProfile } from './types'

export type AccountContextType = {
  profile: UserProfile | null
  setProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>
}

const AccountLayout: React.FC = () => {
  const { isAuthenticated, isLoading, login, logout } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) { login(); return }
    
    const fetchProfile = async () => {
      try {
        const res = await userApi.getMe()
        const data = await res.json()
        setProfile(data.data)
      } catch (err) {
        console.error('Lỗi tải profile:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [isAuthenticated, isLoading, login])

  if (isLoading || loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <span className="text-muted-foreground">Đang tải thông tin...</span>
    </div>
  )
  if (!isAuthenticated) return null

  const fullName = profile ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim() : ''

  const sidebarItems = [
    { id: 'profile', icon: User, label: 'Thông tin tài khoản', href: '/account/profile' },
    { id: 'orders', icon: Package, label: 'Đơn hàng của tôi', href: '/account/orders' },
    { id: 'pc-builds', icon: Monitor, label: 'Cấu hình PC', href: '/account/pc-builds' },
    { id: 'addresses', icon: MapPin, label: 'Sổ địa chỉ', href: '/account/addresses' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Determine active title for breadcrumb
  let activeTitle = 'Thông tin tài khoản'
  if (location.pathname.includes('/account/orders')) activeTitle = 'Đơn hàng của tôi'
  if (location.pathname.includes('/account/addresses')) activeTitle = 'Sổ địa chỉ'

  return (
    <div className="relative flex flex-col w-full">
      <main className="max-w-[1280px] mx-auto w-full px-4 md:px-10 py-6">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 mb-6 text-sm text-muted-foreground">
          <a className="font-medium hover:text-primary" href="/">Trang chủ</a>
          <span>/</span>
          <a className="font-medium hover:text-primary" href="/account">Tài khoản</a>
          <span>/</span>
          <span className="text-primary font-semibold">{activeTitle}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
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
                  {sidebarItems.map((item) => {
                    const isActive = location.pathname === item.href || (item.id === 'profile' && location.pathname === '/account');
                    return (
                      <NavLink
                        key={item.id}
                        to={item.href}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        }`}
                      >
                        <item.icon className="size-5" />
                        {item.label}
                      </NavLink>
                    )
                  })}
                  <div className="h-px bg-border my-2" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors w-full text-left"
                  >
                    <LogOut className="size-5" />
                    Đăng xuất
                  </button>
                </nav>
              </CardContent>
            </Card>
          </aside>

          <div className="flex-1 flex flex-col gap-8">
            <Outlet context={{ profile, setProfile } satisfies AccountContextType} />
          </div>
        </div>
      </main>
    </div>
  )
}

export default AccountLayout
