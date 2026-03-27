import { useState } from 'react';
import { Outlet, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface NavGroupProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const NavGroup = ({ title, icon, children, defaultOpen = false }: NavGroupProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="flex flex-col gap-1 mt-2">
      <div 
        className="flex items-center justify-between px-3 py-2 cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold transition-colors group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-slate-400 dark:text-slate-500 group-hover:text-[var(--accent-blue)] transition-colors">{icon}</span>
          <p className="text-xs uppercase tracking-wider">{title}</p>
        </div>
        <span className={`material-symbols-outlined text-sm transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </div>
      {isOpen && (
        <div className="flex flex-col gap-1 pl-3 md:pl-4 ml-3 border-l border-slate-200 dark:border-slate-700/50 mt-1">
          {children}
        </div>
      )}
    </div>
  );
};

export default function AdminLayout() {
  const { isAuthenticated, isLoading, hasRole, logout } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-[#0d80f2] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-500">Đang xác thực quyền truy cập...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !(hasRole('ADMIN') || hasRole('TECH_STAFF') || hasRole('admin') || hasRole('tech_staff'))) {
    return <Navigate to="/" replace />;
  }

  const isAdmin = hasRole('ADMIN');

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 transition-colors cursor-pointer rounded-lg ${isActive
      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-bold'
      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white font-medium'
    }`;

  const iconClass = ({ isActive }: { isActive: boolean }) =>
    `material-symbols-outlined text-[1.15rem] leading-none ${isActive ? 'text-blue-600 dark:text-blue-400' : ''}`;

  const isProductOpen = location.pathname.includes('/admin/categories') || location.pathname.includes('/admin/brands') || location.pathname.includes('/admin/attributes') || location.pathname.includes('/admin/variants') || location.pathname.includes('/admin/inventory') || location.pathname.includes('/admin/product-items');
  const isOrderOpen = location.pathname.includes('/admin/orders') || location.pathname.includes('/admin/transactions');
  const isBuildOpen = location.pathname.includes('/admin/pc-builds') || location.pathname.includes('/admin/pc-types');
  const isTechOpen = location.pathname.includes('/admin/technician');

  return (
    <div
      className="relative flex h-auto min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 overflow-x-hidden font-sans"
      style={{
        '--primary-neon': '#00d2ff',
        '--accent-blue': '#0d80f2',
        '--bg-deep': '#0a1118',
        '--bg-card': '#162431',
        '--border-glass': 'rgba(255,255,255,0.1)',
        '--warning-orange': '#ff9800',
        '--danger-red': '#ff4d4d',
      } as React.CSSProperties}
    >
      <div className="layout-container flex h-full grow flex-row">
        {/* Sidebar */}
        <div className="layout-content-container flex flex-col w-72 border-r border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 shrink-0">
          <div className="flex h-full flex-col justify-between p-4 sticky top-0 h-screen overflow-y-auto hidden-scrollbar">
            <div className="flex flex-col gap-4">
              <div className="px-3 py-4 mb-2">
                <h1 className="text-slate-900 dark:text-white text-xl font-black tracking-tighter flex items-center gap-2">
                  <span className="w-8 h-8 bg-[var(--accent-blue)] text-white rounded flex items-center justify-center text-xs">G6</span>
                  GROUP6.VN ADMIN
                </h1>
              </div>
              <nav className="flex flex-col gap-1">
                <NavLink to="/admin" end className={navLinkClass}>
                  {({ isActive }) => (
                    <>
                      <span className={iconClass({ isActive })}>dashboard</span>
                      <p className="text-sm">Bảng Điều Khiển</p>
                    </>
                  )}
                </NavLink>

                <NavGroup title="Quản Lý Đơn Hàng" icon="shopping_bag" defaultOpen={isOrderOpen}>
                  <NavLink to="/admin/orders" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>receipt_long</span>
                        <p className="text-sm">Đơn Hàng</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/transactions" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>history</span>
                        <p className="text-sm">Lịch Sử Giao Dịch</p>
                      </>
                    )}
                  </NavLink>
                </NavGroup>

                <NavGroup title="Quản Lý Sản Phẩm" icon="inventory" defaultOpen={isProductOpen}>
                  <NavLink to="/admin/categories" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>folder_special</span>
                        <p className="text-sm">Danh Mục</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/brands" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>stars</span>
                        <p className="text-sm">Thương Hiệu</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/attributes" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>tune</span>
                        <p className="text-sm">Thuộc Tính</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/variants" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>style</span>
                        <p className="text-sm">Biến Thể Sản Phẩm</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/inventory" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>inventory_2</span>
                        <p className="text-sm">Kho Hàng</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/product-items" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>qr_code_2</span>
                        <p className="text-sm">Máy Theo Serial</p>
                      </>
                    )}
                  </NavLink>
                </NavGroup>

                <NavGroup title="Hệ Sinh Thái PC" icon="memory" defaultOpen={isBuildOpen}>
                  <NavLink to="/admin/pc-builds" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>build</span>
                        <p className="text-sm">Đơn Lắp Ráp</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/pc-types" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>view_list</span>
                        <p className="text-sm">Mẫu PC & Khe Cắm</p>
                      </>
                    )}
                  </NavLink>
                </NavGroup>

                <NavGroup title="Bàn Làm Việc Kỹ Thuật" icon="engineering" defaultOpen={isTechOpen}>
                  <NavLink to="/admin/technician/pending" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>assignment_late</span>
                        <p className="text-sm">Việc Mới Chờ Nhận</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/technician/assigned" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>assignment_ind</span>
                        <p className="text-sm">Việc Của Tôi</p>
                      </>
                    )}
                  </NavLink>
                  <NavLink to="/admin/technician/history" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>history</span>
                        <p className="text-sm">Lịch Sử Công Việc</p>
                      </>
                    )}
                  </NavLink>
                </NavGroup>

                {isAdmin && (
                  <NavLink to="/admin/customers" className={navLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span className={iconClass({ isActive })}>group</span>
                        <p className="text-sm">Khách Hàng</p>
                      </>
                    )}
                  </NavLink>
                )}

                <NavLink to="/admin/warranty-policy" className={navLinkClass}>
                  {({ isActive }) => (
                    <>
                      <span className={iconClass({ isActive })}>policy</span>
                      <p className="text-sm">Chính Sách Bảo Hành</p>
                    </>
                  )}
                </NavLink>

              </nav>
            </div>
            
            <div className="flex flex-col gap-2 border-t border-slate-200 dark:border-slate-700 pt-4 mt-6">
              <NavLink to="/" target="_blank" className="flex items-center gap-3 px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50">
                <span className="material-symbols-outlined">storefront</span>
                <p className="text-sm font-medium">Xem Cửa Hàng</p>
              </NavLink>
              <div className="flex items-center gap-3 px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50">
                <span className="material-symbols-outlined">settings</span>
                <p className="text-sm font-medium">Cài Đặt</p>
              </div>
              <div
                onClick={logout}
                className="flex items-center gap-3 px-3 py-2 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <span className="material-symbols-outlined">logout</span>
                <p className="text-sm font-medium">Đăng Xuất</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col flex-1 min-w-0 bg-slate-50 dark:bg-slate-950 max-h-screen overflow-y-auto">
          <div className="w-full">
            <Outlet />
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .hidden-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hidden-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
