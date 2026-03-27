import { useShop } from '@/contexts/ShopContext'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { cartItemApi } from '@/features/cart/api/cartApi'
import {
  pcBuildService,
  type CompatibilityCheckResponse,
  type ComponentDetail,
  type PCTypeDTO,
  type PCTypeSlotDTO,
} from '@/features/pc-builder/services/PcBuildService'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { ComponentSelectModal } from './ComponentSelectModal'

const SLOTS = [
  { id: 'CPU', name: 'Vi xử lý (CPU)', icon: 'memory' },
  { id: 'MAINBOARD', name: 'Bo mạch chủ (Mainboard)', icon: 'developer_board' },
  { id: 'RAM', name: 'Bộ nhớ trong (RAM)', icon: 'memory_alt' },
  { id: 'VGA', name: 'Card màn hình (VGA)', icon: 'dns' },
  { id: 'STORAGE', name: 'Ổ cứng (SSD/HDD)', icon: 'hard_drive' },
  { id: 'PSU', name: 'Nguồn máy tính (PSU)', icon: 'power' },
  { id: 'CASE', name: 'Vỏ máy tính (Case)', icon: 'desktop_windows' },
  { id: 'COOLER', name: 'Tản nhiệt (Cooler)', icon: 'mode_fan' },
]

export const PCBuilderManualPanel = () => {
  const [selectedComponents, setSelectedComponents] = useState<
    Record<string, ComponentDetail>
  >({})
  const [activeModalCategory, setActiveModalCategory] = useState<string | null>(
    null
  )

  const { isAuthenticated } = useAuth()
  const { refreshCart } = useShop()
  const [pcTypes, setPcTypes] = useState<PCTypeDTO[]>([])
  const [pcTypeSlots, setPcTypeSlots] = useState<PCTypeSlotDTO[]>([])
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [buildName, setBuildName] = useState('')
  const [selectedPcTypeId, setSelectedPcTypeId] = useState<string>('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const res = await pcBuildService.getPcTypes()
        if (res.success && res.data && res.data.length > 0) {
          setPcTypes(res.data)
          setSelectedPcTypeId(res.data[0].id)
          const typeId = res.data[0].id
          const slotsRes = await pcBuildService.getPcTypeSlots(typeId)
          if (slotsRes.success && slotsRes.data) {
            setPcTypeSlots(slotsRes.data)
          }
        }
      } catch (e) {
        console.error(e)
      }
    }
    fetchTypes()
  }, [])

  const [compatibility, setCompatibility] =
    useState<CompatibilityCheckResponse | null>(null)
  const [isChecking, setIsChecking] = useState(false)

  // Calculate totals
  const totalPrice = useMemo(() => {
    return Object.values(selectedComponents).reduce(
      (sum, item) => sum + item.price,
      0
    )
  }, [selectedComponents])

  const totalWattage =
    compatibility?.totalWattage ||
    Object.values(selectedComponents).reduce(
      (sum, item) => sum + (item.specs?.tdp || 0),
      0
    )

  // Check compatibility whenever selection changes
  useEffect(() => {
    const componentIds = Object.values(selectedComponents).map((c) => c.id)
    if (componentIds.length > 0) {
      checkCompat(componentIds)
    } else {
      setCompatibility(null)
    }
  }, [selectedComponents])

  const checkCompat = async (ids: string[]) => {
    setIsChecking(true)
    try {
      const res = await pcBuildService.checkCompatibility(ids)
      if (res.success && res.data) {
        setCompatibility(res.data)
      }
    } catch (error) {
      console.error('Lỗi khi kiểm tra tương thích:', error)
    } finally {
      setIsChecking(false)
    }
  }

  const handleSelectComponent = (
    category: string,
    component: ComponentDetail
  ) => {
    setSelectedComponents((prev) => ({
      ...prev,
      [category]: component,
    }))
    setActiveModalCategory(null)
  }

  const handleRemoveComponent = (category: string) => {
    setSelectedComponents((prev) => {
      const next = { ...prev }
      delete next[category]
      return next
    })
  }

  const currentSelectionCount = Object.keys(selectedComponents).length
  const STORAGE_KEY = 'pc_builder_saved_selection'

  // Load saved configuration on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Object.keys(parsed).length > 0) {
          setSelectedComponents(parsed)
          toast.success('Đã khôi phục cấu hình linh kiện đang build dở!')
        }
      } catch (e) {
        console.error('Failed to parse saved build', e)
      }
    }
  }, [])

  // Save to local storage whenever selection changes
  useEffect(() => {
    if (currentSelectionCount > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedComponents))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [selectedComponents, currentSelectionCount])

  const handleProcessAction = async (action: 'SAVE' | 'CART') => {
    if (!isAuthenticated) {
      toast.warning('Vui lòng đăng nhập để thực hiện chức năng này!')
      return
    }
    if (currentSelectionCount === 0) {
      toast.warning('Vui lòng chọn ít nhất 1 linh kiện!')
      return
    }
    if (compatibility && !compatibility.isCompatible) {
      toast.error('Cấu hình xung đột, không thể thực hiện!')
      return
    }
    if (!buildName.trim()) {
      toast.warning('Vui lòng nhập tên cấu hình!')
      return
    }
    if (!selectedPcTypeId) {
      toast.warning('Vui lòng chọn loại máy tính!')
      return
    }

    setIsSaving(true)

    // Map UI Selection to Slots
    const selectedVariants = Object.entries(selectedComponents).map(
      ([categoryCode, comp]) => {
        // Find matching slot for category Code (e.g. 'CPU', 'VGA')
        const matchedSlot =
          pcTypeSlots.length > 0
            ? pcTypeSlots.find((s) =>
                s.categories.some(
                  (c) =>
                    c.slug?.toUpperCase() === categoryCode.toUpperCase() ||
                    c.slug === categoryCode.toLowerCase()
                )
              )
            : null
        return {
          pcTypeSlotId: matchedSlot?.id || null,
          productVariantId: comp.id,
          quantity: 1,
        }
      }
    )

    try {
      // 1. Submit PC Build
      const pcBuildRes = await pcBuildService.saveBuildToCart({
        pcTypeId: selectedPcTypeId,
        name: buildName,
        description: 'Tự build thủ công',
        selectedVariants,
      })

      if (!pcBuildRes.success || !pcBuildRes.data)
        throw new Error('Không thể lưu cấu hình')
      const savedBuildId = pcBuildRes.data.id

      if (action === 'CART') {
        const myCartLocal = localStorage.getItem('myCart')
        if (!myCartLocal) {
          toast.error('Không tìm thấy giỏ hàng. Vui lòng thử lại!')
          setIsSaving(false)
          return
        }
        const cartId = JSON.parse(myCartLocal).id

        // 2. Add variants to cart tagged with pcBuildId
        const requests = selectedVariants.map((variant) => {
          // Type safe way without ANY to find the original item price from the variants array
          const originalComponent = Object.values(selectedComponents).find(
            (c) => {
              // In selectedComponents, id matches productVariantId
              if (c && typeof c === 'object' && 'id' in c) {
                return String(c.id) === String(variant.productVariantId)
              }
              return false
            }
          )
          const price =
            originalComponent &&
            typeof originalComponent === 'object' &&
            'price' in originalComponent
              ? Number(originalComponent.price) || 0
              : 0

          return cartItemApi.addCartItem({
            cartId: cartId,
            productVariantId: variant.productVariantId,
            pcBuildId: savedBuildId,
            quantity: variant.quantity,
            unitPriceSnapshot: price,
          })
        })
        await Promise.all(requests)
        await refreshCart()
        toast.success('Đã thêm bộ PC này vào giỏ hàng!')
      } else {
        toast.success('Đã lưu cấu hình PC vào hồ sơ thành công!')
      }

      setShowSaveModal(false)
      setBuildName('')
      localStorage.removeItem(STORAGE_KEY)
      setSelectedComponents({}) // clear selection after successful save/cart
    } catch (e) {
      console.error(e)
      toast.error('Có lỗi xảy ra. Vui lòng thử lại!')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start animate-[fadeIn_0.5s_ease-out]">
      {/* Left Column: Component Slots (Main Content) */}
      <div className="w-full lg:w-2/3 flex flex-col gap-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
          <span className="material-symbols-outlined text-blue-500">build</span>
          Chọn Linh Kiện
        </h2>

        {SLOTS.map((slot) => {
          const selected = selectedComponents[slot.id]
          return (
            <div
              key={slot.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${selected ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                >
                  {selected?.imageUrl ? (
                    <img
                      src={selected.imageUrl}
                      alt={selected.name}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-3xl">
                      {slot.icon}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">
                    {slot.name}
                  </h3>
                  {selected ? (
                    <div className="flex flex-col">
                      <p className="font-bold text-slate-900 dark:text-white line-clamp-1">
                        {selected.name}
                      </p>
                      <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                        {selected.price.toLocaleString()} ₫
                      </p>
                    </div>
                  ) : (
                    <p className="text-slate-400 dark:text-slate-500 italic text-sm">
                      Chưa chọn linh kiện
                    </p>
                  )}
                </div>
              </div>

              <div className="w-full sm:w-auto flex justify-end gap-2 shrink-0 border-t sm:border-none border-slate-100 dark:border-slate-800 pt-3 sm:pt-0">
                {selected ? (
                  <>
                    <button
                      onClick={() => setActiveModalCategory(slot.id)}
                      className="text-slate-500 hover:text-blue-600 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-2 rounded-lg transition-colors flex items-center justify-center"
                      title="Đổi linh kiện khác"
                    >
                      <span className="material-symbols-outlined">
                        swap_horiz
                      </span>
                    </button>
                    <button
                      onClick={() => handleRemoveComponent(slot.id)}
                      className="text-slate-500 hover:text-red-600 bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/30 p-2 rounded-lg transition-colors flex items-center justify-center"
                      title="Xoá linh kiện"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setActiveModalCategory(slot.id)}
                    className="bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-800/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">
                      add
                    </span>
                    Thêm
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Right Column: Sticky Sidebar (Summary & Checkout) */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6 sticky top-24">
        {/* Alerts & Build Status */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <span className="material-symbols-outlined text-amber-500">
              health_and_safety
            </span>
            Tình Trạng Cấu Hình
          </h3>

          <div className="flex flex-col gap-3">
            {/* Progress */}
            <div>
              <div className="flex justify-between text-sm mb-1 font-semibold text-slate-600 dark:text-slate-300">
                <span>Tiến độ lắp ráp</span>
                <span>
                  {currentSelectionCount}/{SLOTS.length} món
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-linear-to-r from-blue-500 to-cyan-400 transition-all duration-500"
                  style={{
                    width: `${(currentSelectionCount / SLOTS.length) * 100}%`,
                  }}
                ></div>
              </div>
            </div>

            {/* Compatibility Warnings */}
            {isChecking ? (
              <div className="flex items-center gap-2 text-sm text-blue-500 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl mt-2 animate-pulse">
                <span className="material-symbols-outlined animate-spin text-base">
                  sync
                </span>
                <p>Đang kiểm tra tính tương thích...</p>
              </div>
            ) : currentSelectionCount === 0 ? (
              <div className="flex items-start gap-2 text-sm text-slate-500 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl mt-2">
                <span className="material-symbols-outlined text-base">
                  info
                </span>
                <p>
                  Bắt đầu chọn linh kiện. Hệ thống sẽ cảnh báo nếu có xung đột
                  thiết bị.
                </p>
              </div>
            ) : compatibility ? (
              <div className="mt-2 flex flex-col gap-2">
                {compatibility.isCompatible &&
                compatibility.issues.length === 0 ? (
                  <div className="flex items-start gap-2 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-3 rounded-xl">
                    <span className="material-symbols-outlined text-base">
                      check_circle
                    </span>
                    <p className="font-semibold">
                      Các linh kiện tương thích hoàn hảo!
                    </p>
                  </div>
                ) : (
                  compatibility.issues.map((issue, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2 text-sm p-3 rounded-xl ${
                        issue.type === 'ERROR'
                          ? 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20'
                          : 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20'
                      }`}
                    >
                      <span className="material-symbols-outlined text-base mt-0.5 shrink-0">
                        {issue.type === 'ERROR' ? 'error' : 'warning'}
                      </span>
                      <p className="font-semibold">{issue.message}</p>
                    </div>
                  ))
                )}
              </div>
            ) : null}
          </div>
        </div>

        {/* Summary & Price */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <span className="material-symbols-outlined text-emerald-500">
              receipt_long
            </span>
            Tổng Kế Toán
          </h3>

          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="material-symbols-outlined text-amber-500">
                  bolt
                </span>
                <span className="text-sm font-semibold">Ước tính TDP</span>
              </div>
              <span className="font-bold text-slate-900 dark:text-white">
                {totalWattage}W
              </span>
            </div>

            <div className="pt-2">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">
                Tổng Tạm Tính
              </p>
              <p className="text-4xl font-black text-blue-600 dark:text-blue-400">
                {totalPrice.toLocaleString()} ₫
              </p>
            </div>

            <div className="flex flex-col gap-3 mt-4">
              <button
                onClick={() => setShowSaveModal(true)}
                disabled={currentSelectionCount === 0}
                className="w-full bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-white border border-slate-200 dark:border-slate-700 disabled:border-slate-100 disabled:text-slate-300 dark:disabled:border-slate-800 dark:disabled:text-slate-600 disabled:cursor-not-allowed font-bold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">save</span>
                Lưu Cấu Hình
              </button>

              <button
                onClick={() => setShowSaveModal(true)}
                disabled={
                  currentSelectionCount === 0 ||
                  !!(compatibility && !compatibility.isCompatible)
                }
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-600 disabled:cursor-not-allowed font-bold py-4 px-6 rounded-xl shadow-lg transition-transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">
                  shopping_cart_checkout
                </span>
                Thêm Vào Giỏ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Select Modal */}
      <ComponentSelectModal
        isOpen={!!activeModalCategory}
        category={activeModalCategory || ''}
        onClose={() => setActiveModalCategory(null)}
        onSelect={(component) =>
          handleSelectComponent(activeModalCategory!, component)
        }
      />

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Thông Tin Cấu Hình
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
              Vui lòng chọn loại máy và nhập tên cho cấu hình này.
            </p>

            <div className="flex flex-col gap-4 mb-6">
              <div className="text-left">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1 pb-1">
                  Loại máy tính <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedPcTypeId}
                  onChange={(e) => setSelectedPcTypeId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-blue-500 text-slate-800 dark:text-white cursor-pointer"
                >
                  <option value="" disabled>
                    -- Chọn loại PC --
                  </option>
                  {pcTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} - {t.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-left">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1 pb-1">
                  Tên cấu hình <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buildName}
                  onChange={(e) => setBuildName(e.target.value)}
                  placeholder="VD: Định mệnh Game thủ"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-blue-500 text-slate-800 dark:text-white"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setShowSaveModal(false)}
                disabled={isSaving}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={() => handleProcessAction('SAVE')}
                disabled={isSaving || !buildName.trim()}
                className="flex-1 py-3 px-4 rounded-xl font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:text-white transition-colors disabled:opacity-50"
              >
                Lưu Nhưng Chưa Mua
              </button>
              <button
                onClick={() => handleProcessAction('CART')}
                disabled={isSaving || !buildName.trim()}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
              >
                {isSaving ? (
                  <span className="material-symbols-outlined animate-spin text-sm">
                    sync
                  </span>
                ) : null}
                Thêm Giỏ Hàng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
