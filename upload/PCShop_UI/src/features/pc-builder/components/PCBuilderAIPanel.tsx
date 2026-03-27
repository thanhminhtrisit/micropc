import { useShop } from '@/contexts/ShopContext'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { cartItemApi } from '@/features/cart/api/cartApi'
import {
  pcBuildService,
  type AiSuggestResponse,
  type ComponentItem,
  type PCTypeDTO,
} from '@/features/pc-builder/services/PcBuildService'
import { renderReasoning } from '@/shared/utils/renderReasoning'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

export const PCBuilderAIPanel: React.FC = () => {
  const { isAuthenticated } = useAuth()
  const { refreshCart } = useShop()

  const [budget, setBudget] = useState<number | ''>('')
  const [note, setNote] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [loadingText, setLoadingText] = useState('')
  const [result, setResult] = useState<AiSuggestResponse | null>(null)

  const [pcTypes, setPcTypes] = useState<PCTypeDTO[]>([])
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
          // Default selection if available
          if (res.data.length > 0) {
            setSelectedPcTypeId(res.data[0].id)
          }
        }
      } catch (e) {
        console.error(e)
      }
    }
    fetchTypes()
  }, [])

  const tags = [
    {
      label: 'Sinh viên IT 15tr',
      type: 'Học tập - Sinh viên IT',
      budget: 15000000,
      note: '',
    },
    {
      label: 'Chơi Black Myth Wukong max setting',
      type: 'Gaming Cao Cấp',
      budget: 35000000,
      note: 'Chơi mượt Black Myth Wukong max setting',
    },
    {
      label: 'Làm đồ họa 3D render',
      type: 'Làm việc - Đồ họa 3D',
      budget: 40000000,
      note: 'Render 3D, Blender, Maya',
    },
  ]

  const handleTagClick = (tagData: (typeof tags)[0]) => {
    if (pcTypes.length > 0) {
      const match = pcTypes.find(
        (t) =>
          t.name.toLowerCase().includes(tagData.type.toLowerCase()) ||
          tagData.type.toLowerCase().includes(t.name.toLowerCase())
      )
      setSelectedPcTypeId(match ? match.id : pcTypes[0].id)
    }
    setBudget(tagData.budget)
    setNote(tagData.note)
  }

  const simulateLoadingText = () => {
    const texts = [
      'Đang phân tích ngân sách...',
      'Đang tìm linh kiện tương thích...',
      'Hoàn thiện cấu hình...',
    ]
    let i = 0
    setLoadingText(texts[0])
    const interval = setInterval(() => {
      i++
      if (i < texts.length) {
        setLoadingText(texts[i])
      } else {
        clearInterval(interval)
      }
    }, 1500)
    return interval
  }

  const handleSuggest = async () => {
    if (!selectedPcTypeId) {
      toast.warning('Vui lòng chọn loại máy tính!')
      return
    }
    if (!budget || budget < 1000000) {
      toast.warning('Vui lòng nhập ngân sách hợp lệ (tối thiểu 1,000,000đ)!')
      return
    }
    setIsLoading(true)
    const interval = simulateLoadingText()

    try {
      const selectedType = pcTypes.find((t) => t.id === selectedPcTypeId)
      const typeName = selectedType ? selectedType.name : 'GAMING PC'
      const res = await pcBuildService.aiSuggest({
        type: typeName,
        budget: Number(budget),
        note,
      })
      if (res.success && res.data) {
        setResult(res.data)
      } else {
        toast.error(res.message || 'Không thể lấy gợi ý từ AI lúc này.')
      }
    } catch (error) {
      console.error('AI Suggest Error:', error)
      toast.error('Có lỗi xảy ra khi gọi AI.')
    } finally {
      clearInterval(interval)
      setIsLoading(false)
    }
  }

  const handleProcessAction = async (action: 'SAVE' | 'CART') => {
    if (!isAuthenticated) {
      toast.warning('Vui lòng đăng nhập để thực hiện chức năng này!')
      return
    }
    if (!result || !result.components) return
    if (!buildName.trim()) {
      toast.warning('Vui lòng nhập tên cấu hình!')
      return
    }
    if (!selectedPcTypeId) {
      toast.warning('Vui lòng chọn loại máy tính!')
      return
    }

    setIsSaving(true)

    try {
      // 1. Submit PC Build Data
      const pcBuildRes = await pcBuildService.saveAiBuild({
        pcTypeId: selectedPcTypeId,
        name: buildName,
        description: result.reasoning || 'Gợi ý từ AI',
        aiResponse: result,
      })

      if (!pcBuildRes.success || !pcBuildRes.data)
        throw new Error('Không thể lưu cấu hình')
      const savedBuildId = pcBuildRes.data.id

      if (action === 'CART') {
        // Fetch cart to get active Cart ID
        const myCartLocal = localStorage.getItem('myCart')
        if (!myCartLocal) {
          toast.error('Không tìm thấy giỏ hàng. Vui lòng thử lại!')
          setIsSaving(false)
          return
        }
        const cartId = JSON.parse(myCartLocal).id

        // 2. Insert into OrderService Cart
        const requests = result.components.map((comp) =>
          cartItemApi.addCartItem({
            cartId: cartId,
            productVariantId: comp.variantId,
            pcBuildId: savedBuildId,
            quantity: 1,
            unitPriceSnapshot: comp.price,
          })
        )
        await Promise.all(requests)
        await refreshCart()
        toast.success('Đã thêm bộ PC này vào giỏ hàng!')
      } else {
        toast.success('Đã lưu cấu hình PC thành công!')
      }

      setShowSaveModal(false)
      setBuildName('')
    } catch (e) {
      console.error(e)
      toast.error('Có lỗi xảy ra khi lưu cấu hình. Vui lòng thử lại!')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 animate-[fadeIn_0.5s_ease-out]">
      {/* Search Box Area */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-800 text-center relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none"></div>

        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-500">
          Trợ Lý Build PC AI
        </h2>

        <div className="max-w-3xl mx-auto relative flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 text-left">
                Loại máy tính (*)
              </label>
              <select
                value={selectedPcTypeId}
                onChange={(e) => setSelectedPcTypeId(e.target.value)}
                disabled={isLoading || pcTypes.length === 0}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all shadow-inner cursor-pointer"
              >
                <option value="" disabled>
                  -- Chọn loại PC --
                </option>
                {pcTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 text-left">
                Ngân sách dự kiến (VNĐ) (*)
              </label>
              <input
                type="number"
                value={budget}
                onChange={(e) =>
                  setBudget(e.target.value ? Number(e.target.value) : '')
                }
                disabled={isLoading}
                placeholder="VD: 15000000"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all shadow-inner"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2 relative">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 text-left">
              Ghi chú thêm
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isLoading}
              placeholder="VD: Cần màn hình tần số quét cao, thích LED RGB..."
              className="w-full bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all resize-none shadow-inner pb-14"
              rows={2}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSuggest()
                }
              }}
            />
            <button
              onClick={handleSuggest}
              disabled={isLoading || !selectedPcTypeId || !budget}
              className="absolute bottom-3 right-3 bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-xl">send</span>
            </button>
          </div>
        </div>

        <div className="max-w-3xl mx-auto mt-6 flex flex-wrap justify-center gap-3">
          {tags.map((tag, idx) => (
            <button
              key={idx}
              onClick={() => handleTagClick(tag)}
              disabled={isLoading}
              className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-500 dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors disabled:opacity-50"
            >
              {tag.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12 px-6 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
          <div className="relative w-20 h-20 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-800"></div>
            <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-blue-500 animate-pulse text-2xl">
                memory
              </span>
            </div>
          </div>
          <p className="text-xl font-semibold text-slate-700 dark:text-slate-200 animate-pulse">
            {loadingText}
          </p>
        </div>
      )}

      {/* Result State */}
      {!isLoading && result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-[fadeIn_0.5s_ease-out]">
          {/* Reasoning */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-slate-800 dark:to-slate-800/50 rounded-3xl p-6 shadow-sm border border-blue-100 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-4 p-2 bg-blue-100/50 dark:bg-slate-800 rounded-xl w-fit">
                <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">
                  psychology
                </span>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg pr-2">
                  AI Phân Tích
                </h3>
              </div>
              <div className="text-sm md:text-base">
                {renderReasoning(result.reasoning)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 text-center">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Tổng Ước Tính
              </p>
              <p className="text-3xl md:text-4xl font-black text-blue-600 dark:text-blue-400">
                {result.totalPrice.toLocaleString()} ₫
              </p>
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 py-2 px-4 rounded-xl inline-flex w-fit mx-auto">
                <span className="material-symbols-outlined text-amber-500">
                  bolt
                </span>
                <span>Điện năng: {result.estimatedWattage}W</span>
              </div>
              <div className="flex flex-col gap-3 mt-6">
                <button
                  onClick={() => setShowSaveModal(true)}
                  className="w-full hover:bg-slate-100 text-slate-800 dark:text-white border border-slate-300 dark:border-slate-700 font-bold py-3 rounded-xl shadow-sm transition-transform active:scale-95 flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">save</span>
                  Lưu Cấu Hình
                </button>

                <button
                  onClick={() => setShowSaveModal(true)}
                  className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold py-4 rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">
                    shopping_cart_checkout
                  </span>
                  Thêm Vào Giỏ
                </button>
              </div>
            </div>
          </div>

          {/* Components List */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-xl mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              Danh Sách Linh Kiện Tối Ưu
            </h3>
            <div className="flex flex-col gap-6">
              {Object.entries(
                result.components.reduce(
                  (
                    acc: Record<string, ComponentItem[]>,
                    curr: ComponentItem
                  ) => {
                    if (!acc[curr.categoryId]) acc[curr.categoryId] = []
                    acc[curr.categoryId].push(curr)
                    return acc
                  },
                  {}
                )
              ).map(([category, items], idx) => (
                <div key={idx} className="flex flex-col gap-3">
                  <h4 className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-slate-700 border-dashed pb-2 pl-1">
                    {category}
                  </h4>
                  <div className="flex flex-col gap-3">
                    {items.map((c: ComponentItem, i: number) => (
                      <div
                        key={i}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-700 transition-colors gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="min-w-[60px] px-3 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-[10px] sm:text-xs uppercase text-center whitespace-nowrap shrink-0">
                            {c.categoryId}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {c.name}
                            </p>
                            <p className="text-xs text-slate-500 align-middle">
                              ID: {c.variantId}
                            </p>
                          </div>
                        </div>
                        <div className="font-bold text-slate-800 dark:text-blue-300">
                          {c.price.toLocaleString()} ₫
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Thông Tin Cấu Hình
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
              Vui lòng nhập tên cho cấu hình này.
            </p>

            <div className="flex flex-col gap-4 mb-6">
              <div className="text-left">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1 pb-1">
                  Tên cấu hình <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={buildName}
                  onChange={(e) => setBuildName(e.target.value)}
                  placeholder="VD: Máy trạm Black Myth Wukong"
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
