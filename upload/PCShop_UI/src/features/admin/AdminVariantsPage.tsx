import { useEffect, useState, useCallback } from 'react';
import { variantService, type VariantDTO, type VariantOptionDTO } from '@/features/catalog/services/VariantService';
import { toast } from 'react-toastify';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function AdminVariantsPage() {
  const [variants, setVariants] = useState<VariantDTO[]>([]);
  const [loading, setLoading] = useState(false);

  // Pagination & Search states for Variants
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  // States for selected variant and its options
  const [selectedVariant, setSelectedVariant] = useState<VariantDTO | null>(null);
  const [options, setOptions] = useState<VariantOptionDTO[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  // Modal states for Variants
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentVariant, setCurrentVariant] = useState<Partial<VariantDTO>>({});

  // States for managing Option input
  // States for managing Option input
  const [newOptionValue, setNewOptionValue] = useState('');
  const [editingOption, setEditingOption] = useState<VariantOptionDTO | null>(null);
  const [editOptionValue, setEditOptionValue] = useState('');

  const fetchVariants = useCallback(async () => {
    setLoading(true);
    try {
      const res = await variantService.getAdminVariants({ search, page, size });
      if (res.success && res.data) {
        setVariants(res.data.content);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch variants', err);
    } finally {
      setLoading(false);
    }
  }, [search, page, size]);

  const fetchOptions = useCallback(async (variantId: string) => {
    setLoadingOptions(true);
    try {
      const res = await variantService.getVariantOptions(variantId);
      if (res.success) {
        setOptions(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch options', err);
    } finally {
      setLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    fetchVariants();
  }, [fetchVariants]);

  useEffect(() => {
    if (selectedVariant) {
      fetchOptions(selectedVariant.id);
    } else {
      setOptions([]);
    }
  }, [selectedVariant, fetchOptions]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchVariants();
  };

  const handleSaveVariant = async () => {
    try {
      if (currentVariant.id) {
        await variantService.updateVariant(currentVariant.id, currentVariant.name!);
        toast.success('Cập nhật thuộc tính thành công!');
      } else {
        if (currentVariant.name) {
          await variantService.createVariant(currentVariant.name);
          toast.success('Tạo thuộc tính mới thành công!');
        }
      }
      setIsModalOpen(false);
      fetchVariants();
    } catch (err) {
      console.error('Failed to save variant', err);
      toast.error('Lưu thuộc tính thất bại!');
    }
  };

  const handleDeleteVariant = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa thuộc tính này không? Các sản phẩm hiện tại có thể bị ảnh hưởng.')) {
      try {
        await variantService.deleteVariant(id);
        if (selectedVariant?.id === id) setSelectedVariant(null);
        toast.success('Xóa thuộc tính thành công!');
        fetchVariants();
      } catch (err) {
        console.error('Failed to delete variant', err);
        toast.error('Xóa thuộc tính thất bại!');
      }
    }
  };

  const handleAddOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariant || !newOptionValue.trim()) return;
    try {
      await variantService.createVariantOption(selectedVariant.id, newOptionValue.trim());
      const addedValue = newOptionValue.trim();
      setNewOptionValue('');
      toast.success(`Đã thêm "${addedValue}" vào ${selectedVariant.name}`);
      fetchOptions(selectedVariant.id);
    } catch (err) {
      console.error('Failed to add option', err);
      toast.error('Thêm tùy chọn thất bại!');
    }
  };

  const handleUpdateOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOption || !editOptionValue.trim()) return;
    try {
      await variantService.updateVariantOption(editingOption.id, editOptionValue.trim());
      setEditingOption(null);
      setEditOptionValue('');
      toast.success('Cập nhật tùy chọn thành công!');
      if (selectedVariant) fetchOptions(selectedVariant.id);
    } catch (err) {
      console.error('Failed to update option', err);
      toast.error('Cập nhật tùy chọn thất bại!');
    }
  };

  const handleDeleteOption = async (optionId: string) => {
    if (!selectedVariant) return;
    if (confirm('Xóa tùy chọn này?')) {
      try {
        await variantService.deleteVariantOption(optionId);
        toast.success('Xóa tùy chọn thành công!');
        fetchOptions(selectedVariant.id);
      } catch (err) {
        console.error('Failed to delete option', err);
        toast.error('Xóa tùy chọn thất bại!');
      }
    }
  };

  return (
    <div className="p-8 w-full max-w-[1400px] mx-auto flex flex-col h-[calc(100vh-64px)] overflow-hidden">
      {/* Header section */}
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8 shrink-0">
        <div className="flex flex-col gap-1">
          <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Thuộc Tính Biến Thể</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm">Quản lý các thuộc tính sản phẩm (vd: Màu sắc) và các tuỳ chọn (vd: Đỏ, Xanh).</p>
        </div>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">

        {/* Left Pane: Attributes List */}
        <div className="flex flex-col w-[60%] border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
            <form onSubmit={handleSearch} className="flex-1 max-w-sm relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
              <Input
                type="text"
                placeholder="Tìm kiếm thuộc tính..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white transition-colors"
              />
            </form>
            <Button
              onClick={() => { setCurrentVariant({ name: '' }); setIsModalOpen(true); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-blue)] text-white font-bold text-xs shadow-md hover:bg-blue-600 transition-all ml-4 h-auto"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              Thêm Mới
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <Table className="w-full border-collapse">
              <TableHeader className="sticky top-0 bg-white dark:bg-slate-900 z-10 border-b border-slate-200 dark:border-slate-800">
                <TableRow>
                  <TableHead className="px-4 py-3 text-left text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">Tên Thuộc Tính</TableHead>
                  <TableHead className="px-4 py-3 text-left text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">Mã Tham Chiếu (ID)</TableHead>
                  <TableHead className="px-4 py-3 text-right text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">Thao Tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {loading ? (
                  <TableRow><TableCell colSpan={3} className="text-center py-8 text-slate-500 text-sm">Đang tải...</TableCell></TableRow>
                ) : variants.map((v) => (
                  <TableRow
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`cursor-pointer transition-colors ${selectedVariant?.id === v.id ? 'bg-blue-50 dark:bg-blue-900/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}
                  >
                    <TableCell className="px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      {selectedVariant?.id === v.id && <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>}
                      {v.name}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs text-slate-500 font-mono">{v.id}</TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); setCurrentVariant(v); setIsModalOpen(true); }}
                        className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 mr-2 transition-colors h-8 w-8"
                        title="Sửa"
                      >
                        <span className="material-symbols-outlined text-[18px]">edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handleDeleteVariant(v.id, e)}
                        className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors h-8 w-8"
                        title="Xóa"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {variants.length === 0 && !loading && (
                  <TableRow><TableCell colSpan={3} className="text-center py-8 text-slate-500 text-sm">Không tìm thấy thuộc tính nào.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                Trang {page + 1} / {totalPages}
              </span>
              <div className="flex gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  className="px-2 py-1 h-auto rounded border border-slate-300 dark:border-slate-600 disabled:opacity-30 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Trước
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                  className="px-2 py-1 h-auto rounded border border-slate-300 dark:border-slate-600 disabled:opacity-30 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Sau
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right Pane: Options List */}
        <div className="flex flex-col w-[40%] border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden shadow-sm relative">
          {!selectedVariant ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-50/50 dark:bg-slate-900/50">
              <span className="material-symbols-outlined text-4xl mb-3 opacity-50">data_object</span>
              <p className="text-sm font-medium">Chọn một thuộc tính bên trái để xem và quản lý các tuỳ chọn của nó.</p>
            </div>
          ) : (
            <>
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Tuỳ chọn cho <span className="text-blue-600 dark:text-blue-400">"{selectedVariant.name}"</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">Thêm các giá trị cụ thể như Đỏ, 8GB, v.v.</p>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {loadingOptions ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    <p className="mt-4 text-slate-500 text-sm">Đang tải...</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {options.length === 0 ? (
                      <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-sm flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-3xl opacity-20">list_alt</span>
                        <p>Chưa có tuỳ chọn nào được định nghĩa.</p>
                      </div>
                    ) : (
                      options.map(opt => (
                        <div key={opt.id} className="group relative flex justify-between items-center py-3 px-5 rounded-xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-900/50 hover:shadow-md transition-all">
                          {editingOption?.id === opt.id ? (
                            <form onSubmit={handleUpdateOption} className="flex-1 flex gap-2">
                              <Input
                                autoFocus
                                type="text"
                                value={editOptionValue}
                                onChange={e => setEditOptionValue(e.target.value)}
                                className="flex-1 px-2 py-1 h-auto bg-transparent border-t-0 border-x-0 border-b border-blue-500 rounded-none focus-visible:ring-0 focus-visible:outline-none text-slate-900 dark:text-white"
                              />
                              <Button type="submit" variant="ghost" size="icon" className="text-green-500 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 h-7 w-7">
                                <span className="material-symbols-outlined text-sm">check</span>
                              </Button>
                              <Button type="button" variant="ghost" size="icon" onClick={() => setEditingOption(null)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 h-7 w-7">
                                <span className="material-symbols-outlined text-sm">close</span>
                              </Button>
                            </form>
                          ) : (
                            <>
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{opt.value}</span>
                                <span className="text-[10px] text-slate-400 font-mono">{opt.id}</span>
                              </div>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => { setEditingOption(opt); setEditOptionValue(opt.value); }}
                                  className="p-1.5 h-8 w-8 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                >
                                  <span className="material-symbols-outlined text-[18px]">edit</span>
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteOption(opt.id)}
                                  className="p-1.5 h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                >
                                  <span className="material-symbols-outlined text-[18px]">delete</span>
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <form onSubmit={handleAddOption} className="flex gap-2">
                  <Input
                    type="text"
                    value={newOptionValue}
                    onChange={e => setNewOptionValue(e.target.value)}
                    placeholder="Giá trị tuỳ chọn mới..."
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                  />
                  <Button
                    type="submit"
                    disabled={!newOptionValue.trim()}
                    className="px-4 py-2 h-auto rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Thêm
                  </Button>
                </form>
              </div>
            </>
          )}
        </div>

      </div>

      {/* Modal overlay for Create/Edit Variant */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl w-[400px] border border-slate-200 dark:border-slate-800 animate-[fadeIn_0.2s_ease-out]">
            <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
              {currentVariant.id ? 'Cập Nhật Thuộc Tính' : 'Tạo Thuộc Tính'}
            </h2>
            <div className="flex flex-col gap-3 mb-8">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tên Thuộc Tính <span className="text-red-500">*</span></label>
              <Input
                type="text"
                value={currentVariant.name || ''}
                onChange={(e) => setCurrentVariant({ ...currentVariant, name: e.target.value })}
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="vd: Màu sắc, Dung lượng"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 h-auto rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              >
                Hủy
              </Button>
              <Button
                onClick={handleSaveVariant}
                disabled={!currentVariant.name?.trim()}
                className="px-5 py-2.5 h-auto rounded-lg text-sm font-bold bg-blue-600 hover:text-white text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-md shadow-blue-500/20"
              >
                Lưu
              </Button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  )
}
