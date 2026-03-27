import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { variantService, type ProductVariantDetailDTO, type VariantOptionDTO } from '@/features/catalog/services/VariantService';
import { productService } from '@/features/catalog/services/ProductService';
import { toast } from 'react-toastify';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea"

export default function AdminProductVariantsPage() {
  const queryClient = useQueryClient();

  // Pagination & Search states
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);

  // Update Modal States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState<Partial<ProductVariantDetailDTO>>({});
  const [newSerialNumbers, setNewSerialNumbers] = useState("");
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  // Assignment Modal States
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

  // Data for Assignment
  const [optionsByVariant, setOptionsByVariant] = useState<Record<string, VariantOptionDTO[]>>({});
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [newOptionInputs, setNewOptionInputs] = useState<Record<string, string>>({});

  // 1. Fetch Variants List
  const { data: variantsData, isLoading: loading } = useQuery({
    queryKey: ['adminVariants', search, page, size],
    queryFn: () => variantService.getAdminProductVariants({ search, page, size }).then(res => res.data),
  });

  const variants = variantsData?.content || [];
  const totalPages = variantsData?.totalPages || 0;

  // 2. Fetch Available Variant Attributes
  const { data: availableVariants = [] } = useQuery({
    queryKey: ['availableVariantsAttributes'],
    queryFn: () => variantService.getAllVariants().then(res => res.data || [])
  });

  const loadOptionsForVariant = async (variantId: string) => {
    if (optionsByVariant[variantId]) return; // Already loaded
    try {
      // Pass the selectedVariantId to compute isChose on backend
      const res = await variantService.getVariantOptions(variantId, selectedVariantId || undefined);
      if (res.success && res.data) {
        setOptionsByVariant(prev => ({ ...prev, [variantId]: res.data! }));

        // Use the isChose property from the backend to automatically check options
        const chosenIds = res.data.filter(opt => opt.isChose).map(opt => opt.id);
        if (chosenIds.length > 0) {
          setSelectedOptions(prev => Array.from(new Set([...prev, ...chosenIds])));
        }
      }
    } catch (err) {
      console.error('Failed to load options', err);
    }
  };

  const openAssignModal = (variant: ProductVariantDetailDTO) => {
    // Some DTOs return 'id' while others might nest it or use 'productVariantId'.
    // Ensure we specifically get the string ID.

    console.log(variant)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rawId = variant?.id || (variant as any).variantId;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const variantId = typeof rawId === 'string' ? rawId : ((rawId as any)?.id as string || null);

    setSelectedVariantId(variantId);
    setOptionsByVariant({}); // Clear cache so the backend isChose logic re-runs for the new variant

    // Pre-fill selected options based on existing mapping
    const existingOptionIds = variant.options?.map(opt => opt.id) || [];
    setSelectedOptions(existingOptionIds);
    setIsAssignModalOpen(true);
  };

  const openEditModal = (variant: ProductVariantDetailDTO) => {
    const variantId = variant.id || variant.variantId;
    setEditingVariant({ ...variant, id: variantId });
    setNewSerialNumbers(""); // Reset SNs on open
    setIsEditModalOpen(true);
  };

  const toggleOptionSelection = (optionId: string) => {
    setSelectedOptions(prev =>
      prev.includes(optionId)
        ? prev.filter(id => id !== optionId)
        : [...prev, optionId]
    );
  };

  const handleQuickAddOption = async (variantId: string) => {
    const value = newOptionInputs[variantId];
    if (!value?.trim()) return;
    try {
      const res = await variantService.createVariantOption(variantId, value.trim());
      if (res.success && res.data) {
        toast.success(`Đã thêm "${value.trim()}"`);
        setNewOptionInputs(prev => ({ ...prev, [variantId]: '' }));
        // Refresh options for this variant
        const updatedOptionsRes = await variantService.getVariantOptions(variantId, selectedVariantId || undefined);
        if (updatedOptionsRes.success && updatedOptionsRes.data) {
          setOptionsByVariant(prev => ({ ...prev, [variantId]: updatedOptionsRes.data! }));
        }
      }
    } catch {
      toast.error('Không thể tạo tùy chọn mới');
    }
  };

  const updateMutation = useMutation({
    mutationFn: (data: Partial<ProductVariantDetailDTO>) => {
      if (!data.id) return Promise.reject("Không có ID biến thể");
      return variantService.updateProductVariant(data.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVariants'] });
      toast.success('Cập nhật biến thể thành công!');
      setIsEditModalOpen(false);
    },
    onError: () => toast.error('Cập nhật biến thể thất bại!')
  });

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingThumbnail(true);
    try {
      const res = await productService.uploadImage(file);
      if (res.success && res.data) {
        setEditingVariant(prev => ({ ...prev, thumbnail: res.data }));
        toast.success("Tải ảnh lên thành công");
      } else {
        toast.error(res.message || "Lỗi khi tải ảnh lên");
      }
    } catch (err) {
      console.error('Lỗi upload', err);
      toast.error('Lỗi tải ảnh lên');
    } finally {
      setUploadingThumbnail(false);
    }
  };

  // Mutations
  const assignMutation = useMutation({
    mutationFn: () => {
      console.log("assignMutation called with selectedVariantId:", selectedVariantId, "options:", selectedOptions);
      if (!selectedVariantId) return Promise.reject(new Error('No variant picked: selectedVariantId is null or empty'));
      return variantService.assignVariantOptions(selectedVariantId, selectedOptions);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSuccess: (res: any) => {
      if (Array.isArray(res) || res.success !== false) {
        setIsAssignModalOpen(false);
        queryClient.invalidateQueries({ queryKey: ['adminVariants'] });
        toast.success('Gán thuộc tính thành công!');
      } else {
        toast.error('Lưu không thành công: ' + (res.message || 'Lỗi từ máy chủ'));
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      console.error('Failed to assign options', err);
      const errorMsg = err?.response?.data?.message || err.message || 'Lỗi không xác định';
      toast.error('Có lỗi xảy ra khi gán thuộc tính: ' + errorMsg);
    }
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: boolean }) =>
      variantService.toggleProductVariantStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVariants'] });
      toast.success('Cập nhật trạng thái thành công!');
    },
    onError: () => toast.error('Cập nhật trạng thái thất bại!')
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => variantService.deleteProductVariant(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVariants'] });
      toast.success('Xóa biến thể thành công!');
    },
    onError: () => toast.error('Xóa biến thể thất bại!')
  });

  const handleAssignSave = () => {
    assignMutation.mutate();
  };

  const toggleStatus = (variant: ProductVariantDetailDTO) => {
    const variantId = variant.id || (variant as { productVariantId?: string }).productVariantId;
    if (!variantId) return;
    toggleStatusMutation.mutate({ id: variantId, status: !variant.isActive });
  };

  const handleDelete = (variant: ProductVariantDetailDTO) => {
    const variantId = variant.id || (variant as { productVariantId?: string }).productVariantId;
    if (!variantId) return;
    if (confirm('Xóa biến thể sản phẩm này?')) {
      deleteMutation.mutate(variantId);
    }
  };

  const handleUpdateSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // First update basic info
    await updateMutation.mutateAsync(editingVariant);

    // Then add new items if SNs are provided
    const sns = newSerialNumbers.split('\n')
      .map(sn => sn.trim())
      .filter(sn => sn !== '');

    if (sns.length > 0 && editingVariant.id) {
      try {
        await variantService.addVariantItems(editingVariant.id, sns);
        toast.success(`Đã nhập thành công ${sns.length} sản phẩm mới!`);
        queryClient.invalidateQueries({ queryKey: ['adminVariants'] });
      } catch (error) {
        toast.error('Có lỗi khi nhập Serial Numbers mới.');
        console.error(error);
      }
    }
  };

  return (
    <div className="p-8 w-full max-w-[1200px] mx-auto">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Biến Thể Sản Phẩm (SKU)</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm">Quản lý các cấu hình SKU cụ thể và tồn kho của sản phẩm.</p>
        </div>
      </div>

      {/* Search Bar */}
      <form onSubmit={(e) => { e.preventDefault(); setPage(0); }} className="mb-6 flex gap-2">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <Input
            type="text"
            placeholder="Tìm kiếm theo mã SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
        </div>
        <Button type="submit" variant="secondary" className="px-4 py-2 h-auto bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-colors">
          Tìm Kiếm
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <Table className="w-full border-collapse">
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
              <TableHead className="px-6 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Mã SKU</TableHead>
              <TableHead className="px-6 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Sản Phẩm</TableHead>
              <TableHead className="px-6 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Giá / Tồn Kho</TableHead>
              <TableHead className="px-6 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Trạng Thái</TableHead>
              <TableHead className="px-6 py-4 text-right text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Thao Tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">Đang tải...</TableCell></TableRow>
            ) : variants.map((v, index) => {
              const rowKey = v.id || (v as { productVariantId?: string }).productVariantId || index;
              return (
                <TableRow key={rowKey} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <TableCell className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">{v.sku}</TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Mã biến thể: {v.variantId}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {v.name}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex flex-col gap-1 text-sm">
                      <span className="text-green-600 dark:text-green-400 font-bold">{v.price?.toLocaleString()} VNĐ</span>
                      <span className="text-slate-500 dark:text-slate-400 text-xs">Tồn kho: {v.stockQty}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-sm">
                    <Button
                      variant="ghost"
                      onClick={() => toggleStatus(v)}
                      className={`px-3 py-1 h-auto rounded-md text-xs font-bold transition-colors ${v.isActive
                        ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 dark:hover:bg-green-900/50'
                        : 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50'
                        }`}
                    >
                      {v.isActive ? 'Hoạt Động' : 'Ngừng Hoạt Động'}
                    </Button>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        title="Gán Thuộc Tính"
                        variant="ghost" size="icon"
                        onClick={() => openAssignModal(v)}
                        className="text-orange-500 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 dark:bg-orange-900/20 dark:hover:bg-orange-900/40 p-2 rounded-lg transition-colors"
                      >
                        <span className="material-symbols-outlined text-xl">fact_check</span>
                      </Button>
                      <Button
                        title="Sửa"
                        variant="ghost" size="icon"
                        onClick={() => openEditModal(v)}
                        className="text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 p-2 rounded-lg transition-colors"
                      >
                        <span className="material-symbols-outlined text-xl">edit</span>
                      </Button>
                      <Button
                        title="Xóa"
                        variant="ghost" size="icon"
                        onClick={() => handleDelete(v)}
                        className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 p-2 rounded-lg transition-colors"
                      >
                        <span className="material-symbols-outlined text-xl">delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {variants.length === 0 && !loading && (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">Không tìm thấy biến thể nào.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <span className="text-sm text-slate-600 dark:text-slate-400">
            Trang {page + 1} / {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page === 0}
              onClick={() => setPage(p => Math.max(0, p - 1))}
              className="px-3 py-1 h-auto rounded border border-slate-200 dark:border-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Trước
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              className="px-3 py-1 h-auto rounded border border-slate-200 dark:border-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Sau
            </Button>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl w-full max-w-lg border border-slate-200 dark:border-slate-800 my-auto">
            <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              Cập Nhật Biến Thể SKU
            </h2>
            <form onSubmit={handleUpdateSave} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Mã SKU</label>
                <Input
                  type="text"
                  required
                  value={editingVariant.sku || ''}
                  onChange={e => setEditingVariant({ ...editingVariant, sku: e.target.value })}
                  className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Mã Barcode</label>
                <Input
                  type="text"
                  value={editingVariant.barcode || ''}
                  onChange={e => setEditingVariant({ ...editingVariant, barcode: e.target.value })}
                  className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Hình Ảnh (Thumbnail)</label>
                <div className="flex items-center gap-4">
                  {(editingVariant.thumbnail?.url || editingVariant.thumbnailUrl) && (
                    <div className="flex flex-col gap-1 items-center">
                      <div className="shrink-0 size-16 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                        <img src={editingVariant.thumbnail?.url || editingVariant.thumbnailUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
                      </div>
                      {editingVariant.thumbnail?.publicId && (
                        <span className="text-[10px] text-slate-500 truncate w-16 text-center" title={editingVariant.thumbnail.publicId}>
                          {editingVariant.thumbnail.publicId}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex-1 flex items-center justify-center w-full relative">
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 dark:hover:bg-bray-800 dark:bg-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:hover:border-slate-500 dark:hover:bg-slate-600 transition-all overflow-hidden relative">
                      {uploadingThumbnail ? (
                        <div className="flex items-center justify-center inset-0 absolute bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm z-10 w-full h-full">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <span className="material-symbols-outlined text-slate-400 mb-2">cloud_upload</span>
                          <p className="mb-2 text-sm text-slate-500 dark:text-slate-400"><span className="font-semibold text-blue-600">Nhấn để tải lên</span> hoặc kéo thả</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">SVG, PNG, JPG (MAX. 5MB)</p>
                        </div>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={handleThumbnailUpload} disabled={uploadingThumbnail} />
                    </label>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Giá cơ bản (VNĐ)</label>
                  <Input
                    type="number"
                    required
                    min="0"
                    value={editingVariant.price === undefined ? '' : editingVariant.price}
                    onChange={e => setEditingVariant({ ...editingVariant, price: parseFloat(e.target.value) || 0 })}
                    className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Giá so sánh (VNĐ)</label>
                  <Input
                    type="number"
                    min="0"
                    value={editingVariant.compareAtPrice === undefined ? '' : editingVariant.compareAtPrice}
                    onChange={e => setEditingVariant({ ...editingVariant, compareAtPrice: parseFloat(e.target.value) || 0 })}
                    className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-900/50">
                  <span className="text-sm font-semibold text-blue-800 dark:text-blue-300">Tồn kho hiện tại:</span>
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400">{editingVariant.stockQty || 0}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">barcode_scanner</span>
                  Nhập thêm Serial Number (Để tăng tồn kho)
                </label>
                <Textarea
                  rows={4}
                  value={newSerialNumbers}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewSerialNumbers(e.target.value)}
                  placeholder={"Nhập mỗi SN một dòng hoặc quét mã vạch...\nVD: DELL-XPS-001\nDELL-XPS-002"}
                  className="px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white transition-colors resize-none"
                />
                <p className="text-[10px] text-slate-400">Các mã SN mới sẽ được thêm vào kho và cộng dồn vào tổng số lượng tồn kho.</p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`size-5 rounded border flex items-center justify-center transition-all ${editingVariant.isActive ? 'bg-blue-600 border-blue-600' : 'border-slate-300 dark:border-slate-600'}`}>
                    {editingVariant.isActive && <span className="material-symbols-outlined text-white text-xs text-left">check</span>}
                  </div>
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={editingVariant.isActive === true}
                    onChange={(e) => setEditingVariant({ ...editingVariant, isActive: e.target.checked })}
                  />
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 group-hover:text-blue-600 transition-colors">Đang Kinh Doanh (Active)</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-6 mt-2 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2.5 h-auto rounded-lg text-slate-600 font-medium hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  className="px-5 py-2.5 h-auto rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors shadow-lg"
                >
                  Lưu Thay Đổi
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assignment Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl w-full max-w-3xl border border-slate-200 dark:border-slate-800 my-auto">
            <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">

            </h2>

            <div className="flex flex-col gap-6 max-h-[60vh] overflow-y-auto pr-2">
              {availableVariants.map(variantAttr => (
                <div key={variantAttr.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-slate-800 dark:text-slate-200">{variantAttr.name}</h3>
                    {!optionsByVariant[variantAttr.id] && (
                      <Button
                        variant="link"
                        onClick={() => loadOptionsForVariant(variantAttr.id)}
                        className="text-xs h-auto py-1 px-2 text-blue-500 hover:text-blue-700 font-medium"
                      >
                        Tải danh sách tùy chọn...
                      </Button>
                    )}
                  </div>

                  {optionsByVariant[variantAttr.id] && (
                    <div className="flex flex-col gap-3 mt-2">
                      <div className="flex flex-wrap gap-2">
                        {optionsByVariant[variantAttr.id].map(opt => {
                          const isSelected = selectedOptions.includes(opt.id);
                          return (
                            <Button
                              key={opt.id}
                              variant={isSelected ? "default" : "outline"}
                              onClick={() => toggleOptionSelection(opt.id)}
                              className={`px-4 py-2 h-auto rounded-lg text-sm font-medium border transition-all ${isSelected
                                ? 'bg-blue-600 border-blue-600 text-white shadow-md hover:bg-blue-700'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-500 hover:text-blue-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                                }`}
                            >
                              {opt.value}
                              {isSelected && <span className="material-symbols-outlined text-[14px] ml-2 align-middle">check</span>}
                            </Button>
                          );
                        })}
                        {optionsByVariant[variantAttr.id].length === 0 && (
                          <p className="text-xs text-slate-500 italic">Chưa có giá trị nào.</p>
                        )}
                      </div>

                      <div className="flex gap-2 mt-2 pt-3 border-t border-slate-100 dark:border-slate-800/50">
                        <Input
                          type="text"
                          placeholder={`Thêm giá trị ${variantAttr.name.toLowerCase()} mới...`}
                          value={newOptionInputs[variantAttr.id] || ''}
                          onChange={(e) => setNewOptionInputs(prev => ({ ...prev, [variantAttr.id]: e.target.value }))}
                          className="flex-1 px-3 py-1.5 h-auto text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                        />
                        <Button
                          onClick={() => handleQuickAddOption(variantAttr.id)}
                          disabled={!newOptionInputs[variantAttr.id]?.trim()}
                          className="px-3 py-2 h-auto bg-slate-900 dark:bg-slate-700 text-white rounded-lg text-xs font-bold hover:bg-slate-800 disabled:opacity-30 transition-all flex items-center justify-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">add</span> Thêm
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {availableVariants.length === 0 && (
                <p className="text-slate-500 italic">Không có thuộc tính nào trong hệ thống.</p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-6 mt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="ghost"
                onClick={() => setIsAssignModalOpen(false)}
                className="px-5 py-2.5 h-auto rounded-lg text-slate-600 font-medium hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              >
                Hủy
              </Button>
              <Button
                onClick={handleAssignSave}
                className="px-5 py-2.5 h-auto rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors shadow-lg shadow-blue-500/30"
              >
                Xác Nhận Lưu
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
