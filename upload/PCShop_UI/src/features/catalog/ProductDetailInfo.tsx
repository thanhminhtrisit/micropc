import React from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import type { Product } from '../../shared/types/product.types'
import type { Product as ShopProduct } from '@/shared/types'
import type { VariantOption } from '../products/types/variant.types'
import { useShop } from '../../contexts/ShopContext'

interface Props {
  product: Product
  optionsByVariant?: Record<string, VariantOption[]>
}

export const ProductDetailInfo: React.FC<Props> = ({ product, optionsByVariant = {} }) => {
  const { addToCart } = useShop()
  const navigate = useNavigate()

  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const cartProduct = {
    id: product.id,
    name: product.title,
    slug: product.id,
    price: product.price,
    originalPrice: product.originalPrice,
    thumbnailUrl: product.image,
    isActive: true,
  } as unknown as ShopProduct;

  const handleAddToCart = async () => {
    try {
      await addToCart(cartProduct, 1);
      toast.success('Đã thêm sản phẩm vào giỏ hàng!');
    } catch {
      toast.error('Lỗi khi thêm vào giỏ hàng!');
    }
  }

  const handleBuyNow = async () => {
    try {
      await addToCart(cartProduct, 1);
      navigate('/cart');
    } catch {
      toast.error('Lỗi khi mua ngay!');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Title & Brand Section */}
      <div className="space-y-4">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
          {product.title}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1">
            <span className="text-slate-400 capitalize">Thương hiệu:</span>
            <span className="text-primary font-bold hover:underline cursor-pointer">
              {product.badge || 'CHÍNH HÃNG'}
            </span>
          </div>
          <div className="w-px h-3 bg-slate-300 dark:bg-slate-700"></div>
          <div className="flex items-center gap-1">
            <span className="text-slate-400 capitalize">SKU:</span>
            <span className="text-slate-800 dark:text-slate-200 font-bold">{product.description || product.id.split('-')[0].toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* Price Section */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
        <div className="flex items-baseline gap-4">
          <span className="text-3xl md:text-4xl font-black text-primary">
            {product.price.toLocaleString()}₫
          </span>
          {discount > 0 && (
            <>
              <span className="text-lg text-slate-400 line-through font-medium">
                {product.originalPrice?.toLocaleString()}₫
              </span>
              <span className="px-2 py-1 rounded-md bg-red-100 text-red-600 text-xs font-bold">
                -{discount}%
              </span>
            </>
          )}
        </div>
        <div className="mt-4 flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2 text-green-600 font-bold">
            <span className="material-symbols-outlined text-lg">check_circle</span>
            Còn hàng
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <span className="material-symbols-outlined text-lg">verified</span>
            {product.warrantyPolicy || 'Bảo hành chính hãng'}
          </div>
        </div>
      </div>

      {/* Dynamic Variant Selection - Filtered for key choices */}
      <div className="space-y-6">
        {Object.entries(optionsByVariant)
          .filter(([type]) => {
            const selectableTypes = [
              'RAM', 'Dung lượng', 'Màu', 'Ổ cứng', 'Storage', 'Color',
              'CPU', 'GPU', 'Vi xử lý', 'Đồ họa', 'Màn hình', 'Display'
            ];
            return selectableTypes.some(st => type.toLowerCase().includes(st.toLowerCase()));
          })
          .map(([type, options]) => (
            <div key={type} className="space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {type}: <span className="text-slate-900 dark:text-white">{options[0]?.value || 'N/A'}</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {options.map((option, idx) => (
                  <button
                    key={option.id}
                    className={`px-4 py-2 rounded-lg border-2 text-sm font-bold transition-all ${idx === 0 ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 dark:border-slate-700 hover:border-primary text-slate-500 hover:text-primary'}`}
                  >
                    {option.value}
                  </button>
                ))}
              </div>
            </div>
          ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button onClick={handleBuyNow} className="flex-1 py-4 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-lg shadow-primary/20 transition-all uppercase tracking-wider">
          Mua Ngay
        </button>
        <button onClick={handleAddToCart} className="flex-1 py-4 rounded-xl border-2 border-primary text-primary font-bold text-sm hover:bg-primary/5 transition-all uppercase tracking-wider">
          Thêm vào giỏ hàng
        </button>
      </div>

      {/* Trust Badges */}
      <div className="grid grid-cols-2 gap-4 mt-2">
        <div className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
          <span className="material-symbols-outlined text-slate-400">local_shipping</span>
          <span className="text-[11px] font-bold text-slate-500 leading-tight">Miễn phí vận chuyển tận nhà</span>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
          <span className="material-symbols-outlined text-slate-400">replay</span>
          <span className="text-[11px] font-bold text-slate-500 leading-tight">7 ngày đổi trả dễ dàng</span>
        </div>
      </div>
    </div>
  )
}
