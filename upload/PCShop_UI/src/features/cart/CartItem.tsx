import React from 'react'
import type { Product } from '@/shared/types'
import { Button } from '@/components/ui/button'
import { Minus, Plus, Trash2 } from 'lucide-react'

interface CartItemProps {
  product: Product
  quantity?: number
  onRemove?: () => void
}

export const CartItem: React.FC<CartItemProps> = ({ product, quantity = 1, onRemove }) => {
  return (
    <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-6 border-b last:border-0 hover:bg-muted/30 transition-colors">
      <div className="shrink-0 size-24 bg-muted rounded-lg overflow-hidden border">
        <div 
          className="w-full h-full bg-cover bg-center" 
          style={{ backgroundImage: `url('${product.thumbnail?.url || product.thumbnailUrl}')` }} 
        />
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <h3 className="text-base font-bold truncate">{product.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-1">{product.description}</p>
        
        <div className="mt-3 flex flex-wrap items-center justify-between sm:justify-start gap-6">
          <div className="text-primary font-bold">{product.price.toLocaleString('vi-VN')}₫</div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="size-8">
              <Minus className="size-3" />
            </Button>
            <span className="w-8 text-center font-bold text-sm">{quantity}</span>
            <Button variant="default" size="icon" className="size-8">
              <Plus className="size-3" />
            </Button>
          </div>
        </div>
      </div>

      <div className="hidden sm:flex flex-col items-end gap-2">
        <div className="text-lg font-bold text-foreground">
          {(product.price * quantity).toLocaleString('vi-VN')}₫
        </div>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={onRemove}>
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  )
}
