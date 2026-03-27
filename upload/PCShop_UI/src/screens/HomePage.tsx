import React from 'react'
import { HeroBanner } from '../features/home/HeroBanner'
import { FeatureHighlights } from '../features/home/FeatureHighlights'
import { BrandPartners } from '../features/home/BrandPartners'
import { SidebarMenu } from '../features/home/SidebarMenu'
import { FlashSaleSection } from '../features/home/FlashSaleSection'
import { BestSellerSection } from '../features/home/BestSellerSection'

const HomePage: React.FC = () => {
  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-10 py-6">
      <div className="flex gap-6 mb-8">
        <div className="hidden lg:block">
          <SidebarMenu />
        </div>
        <div className="flex-1 min-w-0">
          <HeroBanner />
        </div>
      </div>
      <FeatureHighlights />
      <FlashSaleSection />
      <BestSellerSection />
      <BrandPartners />
    </div>
  )
}

export default HomePage

