import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { HeaderSearch } from './HeaderSearch'
import { useAuth } from '../../hooks/useAuth'

export const Header: React.FC = () => {
  const { isAuthenticated, isLoading, user, login, logout } = useAuth()

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme')
      if (savedTheme) {
        return savedTheme === 'dark'
      }
      return document.documentElement.classList.contains('dark') || 
             (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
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

  const navItems = [
    { icon: 'memory', label: 'Build PC', to: '/build-pc' },
    { icon: 'devices', label: 'Sản phẩm', to: '/products' },
  ]

  return (
    <header className="sticky top-0 z-50 w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 shadow-sm backdrop-blur">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-10 py-3 flex items-center justify-between gap-6">
        {/* Logo and Main Nav */}
        <div className="flex items-center gap-8 shrink-0">
          <Link to="/" className="text-2xl font-black tracking-wide text-primary">
            Group6.vn
          </Link>
          
          <nav className="hidden lg:flex items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300 transition-colors"
                title={item.label}
              >
                <span className="material-symbols-outlined text-xl">{item.icon}</span>
                <span className="hidden xl:inline">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Search */}
        <HeaderSearch />

        {/* Right Section */}
        <div className="flex items-center gap-4 lg:gap-6 shrink-0">
          <Link
            to="/warranty-lookup"
            className="hidden lg:flex flex-col items-center gap-0.5 text-slate-600 dark:text-slate-300 hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined">verified_user</span>
            <span className="text-[10px] font-medium uppercase">Tra cứu bảo hành</span>
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="flex flex-col items-center gap-0.5 text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors relative"
          >
            <div className="relative">
              <span className="material-symbols-outlined">shopping_cart</span>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 rounded-full border border-white dark:border-slate-950">2</span>
            </div>
            <span className="hidden md:inline text-[10px] font-medium uppercase mt-0.5">Giỏ hàng</span>
          </Link>

          <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 hidden md:block"></div>

          {/* User Section & Theme Toggle */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button 
              onClick={() => setIsDark(!isDark)}
              className="flex items-center justify-center p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-300"
              title={isDark ? \"Giao diện sáng\" : \"Giao diện tối\"}
            >
              <span className="material-symbols-outlined">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {isLoading ? (
              <div className="size-8 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse" />
            ) : isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/account"
                  className="flex flex-col items-center gap-0.5 text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors"
                >
                  <div className="size-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm border-2 border-slate-200 dark:border-slate-700">
                    {user?.firstName?.[0]?.toUpperCase() ?? user?.username?.[0]?.toUpperCase() ?? '?'}
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="hidden md:flex flex-col items-center gap-0.5 text-slate-600 dark:text-slate-300 hover:text-red-500 transition-colors"
                  title="Đăng xuất"
                >
                  <span className="material-symbols-outlined text-[22px]">logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                        <button
                  type="button"
                  onClick={login}
                  className="flex flex-col items-center gap-0.5 text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-[22px]">person</span>
                  <span className="hidden md:inline text-[10px] font-medium uppercase mt-0.5">Đăng nhập</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

