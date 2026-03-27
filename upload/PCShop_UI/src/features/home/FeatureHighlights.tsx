import React from 'react'
import { BadgeCheck, CreditCard, RefreshCcw, Truck } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

type Feature = {
  id: string
  icon: React.ComponentType<{ className?: string }>
  title: string
  subtitle: string
}

export const FeatureHighlights: React.FC = () => {
  const features: Feature[] = [
    { id: '1', icon: CreditCard, title: 'Trả góp 0%', subtitle: 'Duyệt nhanh 5 phút' },
    { id: '2', icon: RefreshCcw, title: 'Thu cũ đổi mới', subtitle: 'Trợ giá đến 2 triệu' },
    { id: '3', icon: BadgeCheck, title: 'Bảo hành 12th', subtitle: 'Chính hãng 100%' },
    { id: '4', icon: Truck, title: 'Giao nhanh 2h', subtitle: 'Miễn phí nội thành' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      {features.map((feature) => (
        <Card key={feature.id} className="h-24 hover:shadow-md transition-shadow">
          <CardContent className="h-full p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <feature.icon className="size-5 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-extrabold uppercase tracking-tight">{feature.title}</span>
              <span className="text-xs text-muted-foreground">{feature.subtitle}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
