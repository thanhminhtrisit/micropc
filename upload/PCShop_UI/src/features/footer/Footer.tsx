import React, { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Send, Globe, Share2, Mail } from 'lucide-react'

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('')

  return (
    <footer className="bg-card border-t pt-12 pb-8">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-10 grid grid-cols-1 md:grid-cols-4 gap-12 mb-8">
        {/* Brand */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <div className="size-8 bg-primary rounded flex items-center justify-center text-primary-foreground font-bold text-sm">
              G6
            </div>
            <h2 className="text-lg font-bold tracking-tight">
              GROUP6<span className="font-light">.VN</span>
            </h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Group6.vn là hệ thống bán lẻ máy tính, linh kiện PC và thiết bị công nghệ hàng đầu Việt Nam.
          </p>
          <div className="flex gap-3">
            {[Globe, Share2, Mail].map((Icon, i) => (
              <Button key={i} variant="outline" size="icon" className="rounded-full size-8">
                <Icon className="size-4" />
              </Button>
            ))}
          </div>
        </div>

        {/* Support */}
        <div className="flex flex-col gap-4">
          <h3 className="font-bold text-sm uppercase tracking-wider">Hỗ trợ khách hàng</h3>
          <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-primary transition-colors">Hướng dẫn mua hàng online</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Chính sách trả góp</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Chính sách bảo hành</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Yêu cầu bảo hành tận nơi</a></li>
          </ul>
        </div>

        {/* About */}
        <div className="flex flex-col gap-4">
          <h3 className="font-bold text-sm uppercase tracking-wider">Về Group6.vn</h3>
          <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-primary transition-colors">Giới thiệu công ty</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Tuyển dụng</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Liên hệ</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Chính sách bảo mật</a></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="flex flex-col gap-4">
          <h3 className="font-bold text-sm uppercase tracking-wider">Đăng ký nhận tin</h3>
          <p className="text-sm text-muted-foreground">
            Nhận thông báo về các chương trình khuyến mãi sớm nhất từ Group6.vn.
          </p>
          <div className="flex gap-2">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email của bạn"
              className="flex-1"
            />
            <Button size="icon">
              <Send className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="max-w-[1280px] mx-auto px-4 lg:px-10 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">© 2024 Group6.vn Store. All rights reserved.</p>
        <div className="flex items-center gap-6 grayscale opacity-50">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-6 w-12 bg-muted rounded" />
          ))}
        </div>
      </div>
    </footer>
  )
}
