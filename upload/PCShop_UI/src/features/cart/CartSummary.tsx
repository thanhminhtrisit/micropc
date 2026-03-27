import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ChevronRight, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

interface CartSummaryProps {
  subtotal: number
  shippingText?: string
  discountText?: string
}

export const CartSummary: React.FC<CartSummaryProps> = ({ subtotal, shippingText = 'Miễn phí', discountText = 'Không có' }) => {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl font-bold">Tóm tắt đơn hàng</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Tạm tính</span>
          <span className="font-medium text-foreground">{subtotal.toLocaleString('vi-VN')}₫</span>
        </div>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Phí vận chuyển</span>
          <span className="text-green-600 font-medium">{shippingText}</span>
        </div>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Mã giảm giá</span>
          <span className="italic">{discountText}</span>
        </div>
        
        <div className="pt-4 border-t flex justify-between items-center">
          <span className="text-lg font-bold">Tổng cộng</span>
          <span className="text-2xl font-black text-primary">{subtotal.toLocaleString('vi-VN')}₫</span>
        </div>
        <p className="text-xs text-muted-foreground text-right italic">(Đã bao gồm thuế VAT)</p>
      </CardContent>
      
      <CardFooter className="flex flex-col gap-4">
        <Link to="/checkout" className={cn(buttonVariants({ size: "lg" }), "w-full font-bold text-base gap-2")}>
          Tiến hành thanh toán
          <ChevronRight className="size-5" />
        </Link>
        
        <div className="w-full relative py-2 mb-2">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t"></div></div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Chấp nhận thanh toán</span>
          </div>
        </div>
        
        <div className="flex justify-center gap-4 opacity-50 mb-2">
          <div className="h-6 w-10 bg-muted rounded" />
          <div className="h-6 w-10 bg-muted rounded" />
          <div className="h-6 w-10 bg-muted rounded" />
          <div className="h-6 w-10 bg-muted rounded" />
        </div>

        <div className="w-full p-4 bg-primary/5 rounded-lg border border-primary/20 flex gap-3">
          <ShieldCheck className="size-5 text-primary shrink-0" />
          <div className="text-xs text-muted-foreground">
            <p className="font-bold text-foreground mb-1">Chính sách bảo vệ</p>
            Cam kết bảo mật thông tin và đổi trả dễ dàng trong vòng 15 ngày.
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
