import React, { useRef } from 'react'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import Autoplay from "embla-carousel-autoplay"

export const HeroBanner: React.FC = () => {
  const plugin = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  )

  const slides = [
    {
      id: 1,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCRLSAzs9rPAPPyvCsZKk1F266Ga5XknNF6Uari18oxa07GaMYgkIk8XOPACjqOIl7W_6SyAIxKB9QL7bULY8YdXp4M3anC72UqcdHkD1A2lvT4FDXeWLXa1Mn0YaiJsj1Gs-MK_U5EMPfu-4LGa7ub5cf4pL6ou42qT3b0LUsumj3PmKx_uXGyJiZk2_wGjtCanJy4Ijc1aALh7IqJZb_9lGJTc69K2C8KIxi9qExFCD3ms5lh3KxikFJmB2kzoHqtlFjdv6qXhiQ',
      tag: 'Back to School',
      title: 'Sắm Laptop Gaming \n Nhận Quà Khủng 5TR',
      description: 'Ưu đãi cực sốc dành cho sinh viên. Giảm trực tiếp 3 triệu và bộ quà tặng Group6 cao cấp.',
      actionLink: '/products'
    },
    {
      id: 2,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDaS267piGIRLfnVtxhOqpQ09VPSp6Br6celmdyRn8b4R6PbD8KTmeEPeXyCC61JA4ddZMIGUymfmc2h8uJ9FUqVvCyjsqusYEVPjhhgSBggfdMsD8mdAgM620gyxJkp3FLpoMKtLarwle1gIu5ufXKjVQYUcoQNGSNXBNlyn-2b_MzQerTf1iCAkp7v868GmJKiTvNTONaYfrRMeoDGq74PdaJB8072u5t8JRTSFv6JnRBakLiEutSaAkMPwU6MxhnInbWH_7C9vA',
      tag: 'Cấu Hình Đỉnh Cao',
      title: 'Lắp PC Tự Chọn \n Giá Tốt Nhất',
      description: 'Đa dạng linh kiện cao cấp từ các thương hiệu hàng đầu thế giới.',
      actionLink: '/pc-builder'
    }
  ]

  return (
    <section className="w-full relative shadow-lg rounded-2xl overflow-hidden border group">
      <Carousel
        plugins={[plugin.current]}
        className="w-full h-full"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{
          loop: true,
          align: "start",
          skipSnaps: false,
          containScroll: false,
        }}
      >
        <CarouselContent className="h-full">
          {slides.map((slide) => (
            <CarouselItem key={slide.id} className="h-full">
              <div
                className="w-full h-[420px] bg-cover bg-center transition-transform duration-700 hover:scale-105"
                style={{ backgroundImage: `url("${slide.image}")` }}
              >
                <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/40 to-transparent flex flex-col justify-center p-8 sm:p-12 text-white">
                  <span className="bg-destructive text-destructive-foreground text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-4">
                    {slide.tag}
                  </span>
                  <h2 className="text-4xl lg:text-5xl font-bold max-w-lg leading-tight mb-4 whitespace-pre-line">
                    {slide.title}
                  </h2>
                  <p className="text-base sm:text-lg text-white/85 max-w-md mb-8 leading-relaxed">
                    {slide.description}
                  </p>
                  <div className="flex gap-4">
                    <Link to={slide.actionLink} className={cn(buttonVariants({ size: "lg" }), "rounded-full px-8 shadow-lg shadow-primary/25")}>
                      Mua ngay
                    </Link>
                    <Link to={slide.actionLink} className={cn(buttonVariants({ size: "lg", variant: "secondary" }), "rounded-full px-8 bg-white/10 text-white border border-white/20 hover:bg-white/20")}>
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 text-white border-white/20 hover:bg-black/40 hover:text-white" />
        <CarouselNext className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 text-white border-white/20 hover:bg-black/40 hover:text-white" />
      </Carousel>
    </section>
  )
}
