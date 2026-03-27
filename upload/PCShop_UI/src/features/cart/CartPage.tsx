import React, { useEffect, useState, useMemo } from 'react'
import { CartItem } from './CartItem'
import { CartSummary } from './CartSummary'
import { useShop } from '../../contexts/ShopContext'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Card, CardContent } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ArrowLeft, ChevronDown, ChevronUp, Monitor } from 'lucide-react'
import { Link } from 'react-router-dom'
import { pcBuildService } from '@/features/pc-builder/services/PcBuildService'

export const CartPage: React.FC = () => {
  const { isAuthenticated } = useAuth()
  const { cartItems, clearCart, refreshCart, removeFromCart } = useShop()

  useEffect(() => {
    if (!isAuthenticated) return
    refreshCart()
  }, [isAuthenticated, refreshCart])
  
  const subtotal = cartItems.reduce((s, item) => s + item.product.price * item.quantity, 0)

  // Group items by pcBuildId
  const standaloneItems = useMemo(() => cartItems.filter(item => !item.pcBuildId), [cartItems]);
  
  const buildItemsMap = useMemo(() => {
    return cartItems.reduce((acc, item) => {
      if (item.pcBuildId) {
        if (!acc[item.pcBuildId]) acc[item.pcBuildId] = [];
        acc[item.pcBuildId].push(item);
      }
      return acc;
    }, {} as Record<string, typeof cartItems>);
  }, [cartItems]);

  const [buildNames, setBuildNames] = useState<Record<string, string>>({});
  const [expandedBuilds, setExpandedBuilds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const buildIds = Object.keys(buildItemsMap);
    buildIds.forEach(async (id) => {
      if (!buildNames[id]) {
        try {
          const res = await pcBuildService.getBuildById(id);
          if (res?.success && res?.data) {
            setBuildNames(prev => ({ ...prev, [id]: res.data.name }));
          }
        } catch {
           console.log('Build name fetch failed for', id);
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildItemsMap]);

  const toggleBuildExpand = (id: string) => {
    setExpandedBuilds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="max-w-[1280px] mx-auto px-4 lg:px-10 py-8">
      <nav className="flex mb-6 text-sm font-medium text-muted-foreground">
        <Link to="/" className="hover:text-primary">Trang chủ</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Giỏ hàng</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tight mb-2">Giỏ hàng của bạn</h1>
        <p className="text-muted-foreground">
          Bạn đang có <span className="font-bold text-primary">{cartItems.length} sản phẩm</span> trong giỏ hàng
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-4">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {cartItems.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-4">
                  <p className="text-lg">Giỏ hàng của bạn đang trống.</p>
                  <Link to="/products" className={cn(buttonVariants({ variant: "outline" }))}>
                    Khám phá sản phẩm
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col">
                  {/* Standalone Items */}
                  {standaloneItems.map((item) => (
                    <CartItem key={item.id || item.product.id} product={item.product} quantity={item.quantity} onRemove={() => removeFromCart(String(item.product.id))} />
                  ))}

                  {/* PC Build Bundles */}
                  {Object.entries(buildItemsMap).map(([buildId, items]) => {
                    const isExpanded = expandedBuilds[buildId];
                    const buildTotal = items.reduce((s, item) => s + item.product.price * item.quantity, 0);
                    const buildName = buildNames[buildId] || `Cấu Hình PC #${buildId.toString().substring(0, 6)}`;

                    return (
                      <div key={buildId} className="border-t border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
                        <div 
                          className="flex items-center justify-between p-4 sm:p-6 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                          onClick={() => toggleBuildExpand(buildId)}
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                              <Monitor size={24} />
                            </div>
                            <div className="flex flex-col">
                              <h3 className="font-bold text-lg text-slate-900 dark:text-white">{buildName}</h3>
                              <p className="text-sm text-slate-500">Bộ {items.length} linh kiện</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-end gap-6">
                            <div className="text-right hidden sm:block">
                              <p className="font-black text-lg text-blue-600 dark:text-blue-400">{buildTotal.toLocaleString()} ₫</p>
                            </div>
                            <button className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors bg-white dark:bg-slate-800 p-2 rounded-full shadow-sm">
                              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                            </button>
                          </div>
                        </div>

                        {/* Mobile price display */}
                        <div className="px-4 pb-4 sm:hidden flex justify-between items-center">
                          <span className="text-sm font-medium text-slate-500">Tổng bộ PC:</span>
                          <span className="font-black text-lg text-blue-600 dark:text-blue-400">{buildTotal.toLocaleString()} ₫</span>
                        </div>

                        {isExpanded && (
                          <div className="flex flex-col bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 px-4 py-2 sm:px-12">
                            {items.map((item) => (
                              <div key={item.id || item.product.id} className="scale-[0.98] origin-left border-b border-dashed border-slate-100 dark:border-slate-800 last:border-0 py-2">
                                <CartItem product={item.product} quantity={item.quantity} onRemove={() => removeFromCart(String(item.product.id))} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex items-center justify-between mt-2">
            <Link to="/products" className={cn(buttonVariants({ variant: "link" }), "text-primary font-bold px-0 gap-2 hover:gap-3 transition-all")}>
              <ArrowLeft className="size-4" />
              Tiếp tục mua sắm
            </Link>
            
            {cartItems.length > 0 && (
              <Button 
                variant="ghost" 
                onClick={clearCart}
                className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              >
                Xóa toàn bộ giỏ hàng
              </Button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 sticky top-24">
          <CartSummary subtotal={subtotal} />
        </div>
      </div>
    </main>
  )
}

export default CartPage
