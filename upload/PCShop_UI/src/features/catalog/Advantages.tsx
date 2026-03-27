import React from 'react'

export const Advantages: React.FC = () => {
  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-xl">
        <span className="material-symbols-outlined text-primary size-10 flex items-center justify-center bg-primary/10 rounded-full">verified_user</span>
        <div>
          <p className="text-sm font-bold">Bảo hành 24 tháng</p>
          <p className="text-xs text-slate-500">Cam kết chính hãng bởi Group6.vn</p>
        </div>
      </div>
      <div className="flex items-center gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-xl">
        <span className="material-symbols-outlined text-primary size-10 flex items-center justify-center bg-primary/10 rounded-full">local_shipping</span>
        <div>
          <p className="text-sm font-bold">Giao hàng siêu tốc</p>
          <p className="text-xs text-slate-500">Miễn phí giao nhanh nội thành 2 giờ</p>
        </div>
      </div>
    </div>
  )
}
