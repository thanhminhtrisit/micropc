import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import type { Product } from '@/shared/types'
import { cartApi, cartItemApi } from '../features/cart/api/cartApi'
import { variantService as productVariantService } from '../features/catalog/services/VariantService'
import { useAuth } from '../features/auth/hooks/useAuth'
import { toast } from 'sonner'

export type CartItem = {
  id?: string | number
  product: Product
  quantity: number
  pcBuildId?: string | number
}

type ShopContextValue = {
  products: Product[]
  getProductById: (id: string) => Product | undefined
  cartItems: CartItem[]
  addToCart: (product: Product, quantity?: number) => Promise<void>
  removeFromCart: (productId: string) => Promise<void>
  clearCart: () => Promise<void>
  refreshCart: () => Promise<void>
  isLoadingCart: boolean
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined)

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, token } = useAuth()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [activeCartId, setActiveCartId] = useState<string | number | null>(null)
  const [isLoadingCart, setIsLoadingCart] = useState<boolean>(false)

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setCartItems([])
      setActiveCartId(null)
      return
    }

    try {
      setIsLoadingCart(true)
      // 1. Get active cart from local storage or API
      let cart: { id: string | number; [k: string]: unknown } | null = null
      const localCartStr = localStorage.getItem('myCart')
      if (localCartStr) {
        try {
          cart = JSON.parse(localCartStr)
        } catch (e) {
          console.error('Lỗi parse myCart từ localStorage', e)
        }
      }

      if (!cart) {
        const cartsRes = await cartApi.getMyCart();
        
        if (cartsRes.ok) {
          const resData = await cartsRes.json()
          cart = resData.data ?? resData
          if (cart && cart.id) {
            localStorage.setItem('myCart', JSON.stringify(cart))
          }
        } else {
          console.warn('Giỏ hàng chưa tồn tại hoặc lỗi lấy giỏ hàng')
          cart = null
        }
      }

      if (!cart?.id) {
        setIsLoadingCart(false)
        return
      }
      setActiveCartId(cart.id)

      // 2. Get cart items
      const itemsRes = await cartItemApi.getCartItemsByCartId(cart.id)
      if (!itemsRes.ok) throw new Error('Failed to fetch cart items')
      const itemsData = await itemsRes.json()
      console.log('itemsData', itemsData)
      const rawItems = Array.isArray(itemsData) 
        ? itemsData 
        : (Array.isArray(itemsData.data) ? itemsData.data : (itemsData.data?.content ?? []))

      // 3. Fetch product details for each item
      const populatedItems = await Promise.all(
        rawItems.map(async (item: { id: string | number; productVariantId?: string; productId?: string; quantity: number; unitPriceSnapshot?: number; pcBuildId?: string | number }) => {
          try {
            const variantIdToFetch = (item.productVariantId || item.productId) as string;
            const variantRes = await productVariantService.getProductVariantDetails(variantIdToFetch)
            if (variantRes.success && variantRes.data) {
              const v = variantRes.data
              const flexV = v as unknown as { productName?: string; images?: string[] };
              return {
                id: item.id,
                quantity: item.quantity,
                pcBuildId: item.pcBuildId,
                product: {
                  id: v.variantId || String(item.productVariantId),
                  name: flexV.productName || v.name || v.sku || 'Sản phẩm',
                  slug: v.variantId,
                  price: v.price || item.unitPriceSnapshot || 0,
                  originalPrice: v.compareAtPrice || v.price,
                  thumbnailUrl: v.thumbnailUrl || (flexV.images && flexV.images[0]) || '',
                  isActive: true,
                  description: v.sku || ''
                } as unknown as Product
              }
            }
          } catch (err) {
            console.error('Failed to fetch variant details for item:', item, err)
          }
          // Fallback if product detail fails
          return {
            id: item.id,
            quantity: item.quantity,
            product: {
              id: item.productVariantId || item.productId || 'unknown',
              name: 'Sản phẩm (Không rõ)',
              slug: String(item.productVariantId || item.productId),
              price: item.unitPriceSnapshot || 0,
              originalPrice: item.unitPriceSnapshot || 0,
              thumbnailUrl: '',
              isActive: true,
            } as unknown as Product
          }
        })
      )

      setCartItems(populatedItems.filter(Boolean) as CartItem[])

    } catch (error) {
      console.error('Error syncing cart:', error)
    } finally {
      setIsLoadingCart(false)
    }
  }, [isAuthenticated, token])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  const addToCart = async (product: Product, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để thêm vào giỏ hàng!')
      return
    }
    if (!activeCartId) {
      toast.error('Giỏ hàng chưa sẵn sàng, vui lòng thử lại!')
      return
    }

    try {
      const existing = cartItems.find((item) => String(item.product.id) === String(product.id))
      
      if (existing && existing.id) {
        // Update existing item
        await cartItemApi.updateCartItem(existing.id, {
          cartId: activeCartId,
          productVariantId: product.id,
          quantity: existing.quantity + quantity,
          unitPriceSnapshot: product.price
        })
      } else {
        // Add new item
        await cartItemApi.addCartItem({
          cartId: activeCartId,
          productVariantId: product.id,
          quantity,
          unitPriceSnapshot: product.price
        })
      }
      
      await refreshCart()
      return Promise.resolve()
    } catch (error) {
      console.error('Error adding to cart:', error)
      throw error
    }
  }

  const removeFromCart = async (productId: string) => {
    if (!isAuthenticated) return
    const existing = cartItems.find((item) => String(item.product.id) === String(productId))
    if (!existing?.id) return

    try {
      await cartItemApi.removeCartItem(existing.id)
      await refreshCart()
      toast.success('Đã xóa khỏi giỏ hàng')
    } catch (error) {
      console.error('Error removing from cart:', error)
      toast.error('Lỗi khi xóa khỏi giỏ hàng')
    }
  }

  const clearCart = async () => {
    if (!isAuthenticated || !activeCartId) return
    try {
      // Remove all items specifically
      await Promise.all(cartItems.map(item => item.id ? cartItemApi.removeCartItem(item.id) : Promise.resolve()))
      await refreshCart()
      toast.success('Đã làm trống giỏ hàng')
    } catch (error) {
      console.error('Error clearing cart:', error)
      toast.error('Lỗi khi xóa giỏ hàng')
    }
  }

  const value = useMemo(
    () => ({
      products: [], // Deprecated
      getProductById: () => undefined, // Deprecated
      cartItems,
      addToCart,
      removeFromCart,
      clearCart,
      refreshCart,
      isLoadingCart
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartItems, isLoadingCart, refreshCart]
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useShop = (): ShopContextValue => {
  const ctx = useContext(ShopContext)
  if (!ctx) {
    throw new Error('useShop must be used within a ShopProvider')
  }
  return ctx
}
