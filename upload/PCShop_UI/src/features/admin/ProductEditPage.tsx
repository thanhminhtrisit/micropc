import React from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const ProductEditPage: React.FC = () => {
  return (
    <div className="p-8 w-full max-w-[1200px] mx-auto">
            <div className="flex flex-wrap justify-between gap-3 p-4">
              <p className="text-slate-900 dark:text-white tracking-light text-[32px] font-bold leading-tight min-w-72">Sửa Thông Số Kỹ Thuật</p>
              <Button variant="outline" className="flex min-w-[84px] max-w-[480px] items-center justify-center rounded-lg h-8 px-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm font-medium">Xem Trước Cửa Hàng</Button>
            </div>
            <h2 className="text-slate-900 dark:text-white text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">Thông Số Chung</h2>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Tên Sản Phẩm</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Mã Mô Hình</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
            </div>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Năm Phát Hành</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Hệ Điều Hành</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
            </div>
            <h2 className="text-slate-900 dark:text-white text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">Hiệu Suất</h2>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Bộ Xử Lý (CPU)</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Bộ Nhớ RAM</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
            </div>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Lưu Trữ (Ổ cứng)</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Card Đồ Họa</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
            </div>
            <h2 className="text-slate-900 dark:text-white text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">Kết Nối</h2>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Wi-Fi</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Bluetooth</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
            </div>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">Cổng USB</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal pb-2">HDMI</p>
                <Input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-white dark:bg-slate-900 focus:border-none h-14 placeholder:text-slate-600 dark:text-slate-400 p-4 text-base font-normal leading-normal" />
              </label>
            </div>
            <div className="flex justify-stretch">
              <div className="flex flex-1 gap-3 flex-wrap px-4 py-3 justify-end">
                <Button className="flex min-w-[84px] h-auto max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg px-4 bg-primary dark:bg-primary-dark hover:bg-primary/90 text-white text-sm font-bold leading-normal tracking-[0.015em]">
                  <span className="truncate">Lưu Thay Đổi</span>
                </Button>
                <Button variant="outline" className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm font-bold leading-normal tracking-[0.015em]">
                  <span className="truncate">Xem Trước</span>
                </Button>
              </div>
            </div>
    </div>
  )
}

export default ProductEditPage
