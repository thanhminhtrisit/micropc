import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HeaderSearch } from './HeaderSearch'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useShop } from '@/contexts/ShopContext'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Cpu, Monitor, ShoppingCart, Sun, Moon,
  LogOut, User, Package, LogIn,
  CreditCard
} from 'lucide-react'

export const Header: React.FC = () => {
  const { isAuthenticated, isLoading, user, login, logout } = useAuth()
  const { cartItems } = useShop()
  const navigate = useNavigate()

  const cartTotalQuantity = cartItems.reduce((total, item) => total + item.quantity, 0)

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme')
      if (saved) return saved === 'dark'
      return document.documentElement.classList.contains('dark') ||
        (window.matchMedia?.('(prefers-color-scheme: dark)').matches)
    }
    return false
  })

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  const quickLinks = [
    { icon: Cpu, label: 'Build PC', to: '/build-pc' },
    { icon: Monitor, label: 'Sản phẩm', to: '/products' },
  ]

  const categories = [
    { label: 'CPU', to: '/products?category=cpu' },
    { label: 'GPU', to: '/products?category=gpu' },
    { label: 'RAM', to: '/products?category=ram' },
    { label: 'SSD / HDD', to: '/products?category=storage' },
    { label: 'Mainboard', to: '/products?category=mainboard' },
    { label: 'PSU', to: '/products?category=psu' },
    { label: 'Case', to: '/products?category=case' },
    { label: 'Màn hình', to: '/products?category=monitor' },
  ]

  const initial = user?.firstName?.[0]?.toUpperCase() ?? user?.username?.[0]?.toUpperCase() ?? '?'

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="hidden md:block bg-primary text-primary-foreground">
        <div className="mx-auto max-w-[1280px] px-4 lg:px-10 py-1.5 text-xs font-medium flex items-center justify-between">
          <p>
            Freeship đơn từ <span className="font-bold">499K</span> • Đổi trả 7 ngày • Bảo hành chính hãng
          </p>
          <div className="flex items-center gap-4 opacity-95">
            <Link to="/products" className="hover:underline underline-offset-4">
              Sản phẩm
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 lg:px-10 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="text-xl sm:text-2xl font-black tracking-tight text-primary shrink-0">
          Group6<span className="text-foreground">.vn</span>
        </Link>

        {/* Category + Search */}
        <div className="hidden lg:flex items-center gap-3 flex-1">
          <DropdownMenu>
            <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline" }), "gap-2 cursor-pointer")}>
              <span className="text-sm font-semibold">Danh mục</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {categories.map((c) => (
                <DropdownMenuItem key={c.to} onClick={() => navigate(c.to)} className="cursor-pointer">
                  {c.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <HeaderSearch />
        </div>

        {/* Mobile search */}
        <div className="lg:hidden flex-1">
          <HeaderSearch />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 lg:gap-3 shrink-0">
          <nav className="hidden xl:flex items-center gap-1">
            {quickLinks.map((item) => (
              <Link key={item.label} to={item.to} className={cn(buttonVariants({ variant: "ghost" }), "gap-2")}>
                <item.icon className="size-4" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>


          {/* Cart */}
          <Link to="/cart" title="Giỏ hàng" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative")}>
            <ShoppingCart className="size-5" />
            {cartTotalQuantity > 0 && (
              <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 rounded-full border-2 border-background flex items-center justify-center">
                {cartTotalQuantity}
              </span>
            )}
          </Link>

          <div className="w-px h-8 bg-border hidden md:block" />

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsDark(!isDark)}
            title={isDark ? 'Sáng' : 'Tối'}
            aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          >
            {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </Button>

          {/* User */}
          {isLoading ? (
            <div className="size-8 rounded-full bg-muted animate-pulse" />
          ) : isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full cursor-pointer")}>
                <Avatar className="size-8 border-2 border-primary/20">
                  <AvatarFallback className="text-xs font-bold bg-primary text-primary-foreground">{initial}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onClick={() => navigate('/account/profile')} className="gap-2 cursor-pointer">
                  <User className="size-4" /> Tài khoản
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/account/orders')} className="gap-2 cursor-pointer">
                  <Package className="size-4" /> Đơn hàng
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/account/pc-builds')} className="gap-2 cursor-pointer">
                  <Cpu className="size-4" /> Cấu hình PC
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/account/installment')} className="gap-2 cursor-pointer">
                  <CreditCard className="size-4" /> Trả góp
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="gap-2 cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="size-4" /> Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="default" size="sm" onClick={login} className="gap-2">
              <LogIn className="size-4" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
