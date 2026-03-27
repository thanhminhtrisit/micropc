import React from 'react'

export const Promotions: React.FC = () => {
  return (
    <>
      <div className="flex gap-3 text-sm">
        <span className="size-5 bg-primary/20 text-primary flex items-center justify-center rounded-full text-[10px] font-bold shrink-0">1</span>
        <p>Tặng Chuột Gaming ROG Strix Impact II trị giá 890.000₫</p>
      </div>
      <div className="flex gap-3 text-sm">
        <span className="size-5 bg-primary/20 text-primary flex items-center justify-center rounded-full text-[10px] font-bold shrink-0">2</span>
        <p>Tặng Túi chống sốc cao cấp Group6 Edition</p>
      </div>
      <div className="flex gap-3 text-sm">
        <span className="size-5 bg-primary/20 text-primary flex items-center justify-center rounded-full text-[10px] font-bold shrink-0">3</span>
        <p>Giảm thêm 500.000₫ cho Học sinh - Sinh viên khi check-in tại Group6</p>
      </div>
    </>
  )
}
