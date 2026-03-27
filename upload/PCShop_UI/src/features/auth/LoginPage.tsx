import React from 'react'
import { useAuth } from '@/features/auth/hooks/useAuth'

const LoginPage: React.FC = () => {
  const { isAuthenticated, login, register, hasRole } = useAuth()

  React.useEffect(() => {
    if (isAuthenticated) {
      if (hasRole('admin') || hasRole('ADMIN')) {
        window.location.href = '/admin'
      } else {
        const redirectUrl = localStorage.getItem('post_login_redirect') || '/'
        localStorage.removeItem('post_login_redirect')
        window.location.href = redirectUrl.includes('/login') ? '/' : redirectUrl
      }
    }
  }, [isAuthenticated, hasRole])

  if (isAuthenticated) {
    return null
  }

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col">

      <main className="flex-1 flex items-center justify-center p-4 md:p-10">
        <div className="w-full max-w-[1000px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
          <div className="hidden md:flex md:w-5/12 bg-primary p-12 flex-col justify-between relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/3 translate-y-1/3" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 text-white mb-8">
                <span className="material-symbols-outlined text-4xl">terminal</span>
                <h1 className="text-2xl font-bold tracking-tight">Group6.vn</h1>
              </div>
              <h2 className="text-white text-4xl font-bold leading-tight mb-6">Trải nghiệm công nghệ đỉnh cao</h2>
              <p className="text-blue-100 text-lg">Chào mừng bạn trở lại với thế giới máy tính cao cấp. Đăng nhập để nhận các ưu đãi đặc quyền dành riêng cho thành viên.</p>
            </div>
            <div className="relative z-10">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-blue-50">
                  <span className="material-symbols-outlined">verified</span>
                  <span className="text-sm">Sản phẩm chính hãng 100%</span>
                </div>
                <div className="flex items-center gap-3 text-blue-50">
                  <span className="material-symbols-outlined">local_shipping</span>
                  <span className="text-sm">Giao hàng siêu tốc 2h</span>
                </div>
                <div className="flex items-center gap-3 text-blue-50">
                  <span className="material-symbols-outlined">support_agent</span>
                  <span className="text-sm">Hỗ trợ kỹ thuật 24/7</span>
                </div>
              </div>
            </div>
            <div className="absolute -right-20 bottom-0 opacity-20 w-80 h-80 bg-center bg-no-repeat bg-contain" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuB0nmDr2u1H5f8gyeWu6t3hXnlmI-yajKxTqOQq_cj4xwxSPRK2Bbl-fAGct1_epCWpURMaz1OLKenVCeoX194crLILeVFHprpL60Bwn2qdbjNCNqUimyuUNm0-AolLiGKs87wt67TqF5kQmBloQvMM2e7wyTkp4OIXAYTZ7mbtgRFjd311fcbsYtHbpI_u1pv1cLxKxnYIeG-6wmjKusc4Gwt9P03BnSaoIPr4mFZ63ScDBL45vwVen5xyhHx3du2lug-te3NGgBo')" }} />
          </div>

          <div className="w-full md:w-7/12 p-8 md:p-12 flex flex-col">
            <div className="mb-8">
              <div className="flex border-b border-slate-200 dark:border-slate-800 dark:border-slate-700 gap-8">
                <button className="flex flex-col items-center justify-center border-b-[3px] border-primary text-slate-900 dark:text-white pb-[13px] pt-4 px-2 focus:outline-none">
                  <p className="text-sm font-bold leading-normal tracking-wide">Đăng nhập</p>
                </button>
                <button onClick={register} className="flex flex-col items-center justify-center border-b-[3px] border-transparent text-slate-500 dark:text-slate-400 pb-[13px] pt-4 px-2 hover:text-primary transition-colors focus:outline-none">
                  <p className="text-sm font-bold leading-normal tracking-wide">Đăng ký</p>
                </button>
              </div>
            </div>

            <div className="flex-1">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Mừng bạn trở lại!</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-8">Vui lòng nhập thông tin tài khoản của bạn.</p>

              <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); login(); }}>
                <div className="flex flex-col w-full">
                  <p className="text-slate-900 dark:text-slate-200 text-sm font-medium leading-normal pb-2">Email hoặc Số điện thoại</p>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">mail</span>
                    <input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-1 focus:ring-primary border border-slate-200 dark:border-slate-800 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-primary h-14 placeholder:text-slate-400 pl-12 pr-4 text-base font-normal transition-all" placeholder="name@example.com" type="text" />
                  </div>
                </div>

                <div className="flex flex-col w-full">
                  <div className="flex justify-between items-center pb-2">
                    <p className="text-slate-900 dark:text-slate-200 text-sm font-medium leading-normal">Mật khẩu</p>
                    <a className="text-primary text-xs font-semibold hover:underline" href="#">Quên mật khẩu?</a>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">lock</span>
                    <input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-1 focus:ring-primary border border-slate-200 dark:border-slate-800 dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-primary h-14 placeholder:text-slate-400 pl-12 pr-12 text-base font-normal transition-all" placeholder="••••••••" type="password" />
                    <button className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors" type="button">
                      <span className="material-symbols-outlined text-xl">visibility</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 py-1">
                  <input className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary dark:bg-slate-800" id="remember" type="checkbox" />
                  <label className="text-sm text-slate-600 dark:text-slate-400 cursor-pointer" htmlFor="remember">Ghi nhớ đăng nhập</label>
                </div>

                <button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-lg transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 mt-4" type="submit">
                  <span>Đăng nhập</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </form>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400">Hoặc đăng nhập với</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button className="flex items-center justify-center gap-3 border border-slate-200 dark:border-slate-700 py-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Google</span>
                </button>
                <button className="flex items-center justify-center gap-3 border border-slate-200 dark:border-slate-700 py-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path>
                  </svg>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Facebook</span>
                </button>
              </div>

              <div className="mt-8 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">Bạn chưa có tài khoản? <button onClick={register} className="text-primary font-bold hover:underline">Đăng ký ngay</button></p>
              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  )
}

export default LoginPage
