import React from 'react'
import { Zap, Truck, CreditCard, Gift } from 'lucide-react'

export const TopPromoBar: React.FC = () => {
  return (
    <div className="bg-destructive text-destructive-foreground text-xs font-bold w-full py-1.5 px-4 hidden md:flex items-center justify-center gap-6 z-[60]">
      <div className="flex items-center gap-2">
        <Zap className="size-4" />
        FLASH SALE — Chỉ trong hôm nay!
      </div>
      <div className="opacity-50">•</div>
      <div className="flex items-center gap-2">
        <Truck className="size-4" />
        Freeship đơn từ 2 triệu
      </div>
      <div className="opacity-50">•</div>
      <div className="flex items-center gap-2">
        <CreditCard className="size-4" />
        Trả góp 0% lãi suất — Duyệt nhanh 5 phút
      </div>
      <div className="opacity-50">•</div>
      <div className="flex items-center gap-2">
        <Gift className="size-4" />
        Mua PC Builder — Tặng bộ phụ kiện 2 triệu
      </div>
    </div>
  )
}
