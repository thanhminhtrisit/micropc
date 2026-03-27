import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/features/catalog/services/ProductService';
import { type ProductDTO } from '@/shared/types';
import { brandService } from '@/features/catalog/services/BrandService';
import { categoryService } from '@/features/catalog/services/CategoryService';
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
import { Textarea } from "@/components/ui/textarea";

export default function InventoryPage(): React.ReactElement {
  const queryClient = useQueryClient();

  // Pagination & Search states
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<ProductDTO>>({ isActive: true });
  const [formStep, setFormStep] = useState(1);
  const [tempStockQty, setTempStockQty] = useState(0);

  // Step 2 & 3 States
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState(0);
  const [serialNumbers, setSerialNumbers] = useState('');
  
  // Upload States
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  // Data Fetching with React Query
  const { data: productsData, isLoading: loading } = useQuery({
    queryKey: ['adminProducts', search, page, size],
    queryFn: () => productService.getAdminProducts({ search, page, size }).then(res => res.data),
  });

  const products = productsData?.content || [];
  const totalPages = productsData?.totalPages || 0;

  const { data: brands = [] } = useQuery({
    queryKey: ['adminBrandsAll'],
    queryFn: () => brandService.getAdminBrands({ size: 100 }).then(res => res.data?.content || [])
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['adminCategoriesAll'],
    queryFn: () => categoryService.getAdminCategories({ size: 100 }).then(res => res.data?.content || [])
  });

  const { data: stats } = useQuery({
    queryKey: ['productStockStats'],
    queryFn: () => productService.getStockStats().then(res => res.data)
  });

  // Handlers
  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingThumbnail(true);
    try {
      const res = await productService.uploadImage(file);
      if (res.success && res.data) {
        setCurrentProduct(prev => ({ ...prev, thumbnail: res.data }));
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

  const handleSave = async () => {
    try {
      if (currentProduct.id) {
        // Simple update for existing product info
        await productService.updateProduct(currentProduct.id, currentProduct);
      } else {
        // Inventory Intake Flow for new products
        const intakeData = {
          productName: currentProduct.name || '',
          productSlug: currentProduct.slug,
          categoryId: currentProduct.categoryId || '',
          brandId: currentProduct.brandId || '',
          description: currentProduct.description || '',
          thumbnail: currentProduct.thumbnail,
          images: currentProduct.images,
          isActive: currentProduct.isActive === true || currentProduct.isActive === 'true',
          sku: sku,
          barcode: barcode,
          price: price,
          stockQty: tempStockQty,
          serialNumbers: serialNumbers.split('\n').filter(sn => sn.trim() !== '')
        };
        await productService.importInventory(intakeData);
      }

      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['productStockStats'] });
      setIsModalOpen(false);

      // Reset intermediate states
      setSku('');
      setBarcode('');
      setPrice(0);
      setSerialNumbers('');
      setTempStockQty(0);
      toast.success(currentProduct.id ? 'Cập nhật sản phẩm thành công!' : 'Thêm sản phẩm thành công!');
    } catch (err) {
      console.error('Failed to save product', err);
      toast.error('Có lỗi xảy ra khi lưu sản phẩm. Vui lòng kiểm tra lại.');
    }
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['productStockStats'] });
      toast.success('Xóa sản phẩm thành công!');
    },
    onError: (err) => {
      console.error('Failed to delete product', err);
      toast.error('Xóa sản phẩm thất bại!');
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0); // Reset to first page
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="p-8 w-full max-w-[1200px] mx-auto">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <p className="text-slate-900 dark:text-white tracking-tight text-3xl font-extrabold">Quản Lý Sản Phẩm</p>
          <p className="text-slate-600 dark:text-slate-400 text-sm font-normal">Theo dõi và quản lý dữ liệu sản phẩm trong hệ thống.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-white dark:bg-slate-900 transition-all font-medium text-sm">
            <span className="material-symbols-outlined text-lg">description</span>
            Xuất Báo Cáo
          </Button>
          <Button
            onClick={() => {
              setCurrentProduct({ isActive: true });
              setFormStep(1);
              setTempStockQty(0);
              setSku('');
              setBarcode('');
              setPrice(0);
              setSerialNumbers('');
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-all font-bold text-sm shadow-lg shadow-blue-900/20"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            Thêm Sản Phẩm
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-card flex flex-col gap-2 rounded-xl p-5">
          <div className="flex justify-between items-start">
            <p className="text-slate-600 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Tổng Sản Phẩm</p>
            <span className="material-symbols-outlined text-slate-600 dark:text-slate-400 text-lg">category</span>
          </div>
          <p className="text-slate-900 dark:text-white text-3xl font-bold">{stats?.total.toLocaleString() || '0'}</p>
        </div>
        <div className="glass-card flex flex-col gap-2 rounded-xl p-5 border-l-4 border-l-green-500">
          <div className="flex justify-between items-start">
            <p className="text-slate-600 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Còn Hàng</p>
            <span className="material-symbols-outlined text-green-500 text-lg">check_circle</span>
          </div>
          <p className="text-slate-900 dark:text-white text-3xl font-bold">{stats?.inStock.toLocaleString() || '0'}</p>
        </div>
        <div className="glass-card flex flex-col gap-2 rounded-xl p-5 border-l-4 border-l-orange-500">
          <div className="flex justify-between items-start">
            <p className="text-slate-600 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Sắp Hết Hàng</p>
            <span className="material-symbols-outlined text-orange-500 text-lg">warning</span>
          </div>
          <p className="text-slate-900 dark:text-white text-3xl font-bold">{stats?.lowStock.toLocaleString() || '0'}</p>
        </div>
        <div className="glass-card flex flex-col gap-2 rounded-xl p-5 border-l-4 border-l-red-500">
          <div className="flex justify-between items-start">
            <p className="text-slate-600 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Hết Hàng</p>
            <span className="material-symbols-outlined text-red-500 text-lg">cancel</span>
          </div>
          <p className="text-slate-900 dark:text-white text-3xl font-bold">{stats?.outOfStock.toLocaleString() || '0'}</p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="mb-6 flex gap-4">
        <div className="flex-1">
          <div className="flex w-full max-w-md items-stretch rounded-xl h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus-within:border-blue-500 transition-all relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border-none bg-transparent focus-visible:ring-0 text-slate-900 dark:text-white placeholder:text-slate-500 px-3 pl-10 text-sm outline-none"
              placeholder="Tìm kiếm sản phẩm theo tên..."
            />
          </div>
        </div>
        <Button type="submit" variant="secondary" className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium transition-colors hover:bg-slate-200 dark:hover:bg-slate-700">
          Tìm Kiếm
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <Table className="w-full border-collapse">
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-800">
              <TableHead className="px-4 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Thông Tin Sản Phẩm</TableHead>
              <TableHead className="px-4 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Danh Mục</TableHead>
              <TableHead className="px-4 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Trạng Thái</TableHead>
              <TableHead className="px-4 py-4 text-center text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Thao Tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-slate-500">Đang tải...</TableCell></TableRow>
            ) : products.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-slate-500">Không tìm thấy sản phẩm nào.</TableCell></TableRow>
            ) : products.map((p) => (
              <TableRow key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <TableCell className="px-4 py-4">
                  <div className="flex gap-3 items-center">
                    {p.thumbnail?.url || p.thumbnailUrl ? (
                      <img src={p.thumbnail?.url || p.thumbnailUrl} alt={p.name} className="w-10 h-10 object-cover rounded" />
                    ) : (
                      <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-400">image</span>
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span className="text-slate-900 dark:text-white font-semibold text-sm">{p.name}</span>
                      <span className="text-slate-500 text-xs">Slug: {p.slug}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-4 text-slate-600 dark:text-slate-400 text-sm">{p.categoryId || 'Trống'}</TableCell>
                <TableCell className="px-4 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.isActive ? 'Hoạt Động' : 'Ngừng'}
                  </span>
                </TableCell>
                <TableCell className="px-4 py-4 text-center">
                  <div className="flex justify-center gap-2">
                    <Button
                      variant="ghost" size="icon"
                      onClick={() => {
                        setCurrentProduct(p);
                        setFormStep(1);
                        setIsModalOpen(true);
                      }}
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded"
                    >
                      <span className="material-symbols-outlined text-xl">edit</span>
                    </Button>
                    <Button
                      variant="ghost" size="icon"
                      onClick={() => handleDelete(p.id!)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded"
                    >
                      <span className="material-symbols-outlined text-xl">delete</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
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
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Trước
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Sau
            </Button>
          </div>
        </div>
      )}

      {/* Multi-step Modal Wizard */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-200 dark:border-slate-800 my-auto">
            {/* Step Header */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
                {currentProduct.id ? 'Cập Nhật Sản Phẩm' : 'Tạo Sản Phẩm Mới'}
              </h2>

              {/* Only show wizard for New Product */}
              {!currentProduct.id && (
                <div className="flex items-center justify-between relative px-2">
                  <div className="absolute top-4 left-0 w-full h-[2px] bg-slate-100 dark:bg-slate-800 -z-0"></div>
                  <div
                    className="absolute top-4 left-0 h-[2px] bg-blue-500 transition-all duration-500 -z-0"
                    style={{ width: formStep === 1 ? '0%' : formStep === 2 ? '50%' : '100%' }}
                  ></div>

                  {[1, 2, 3].map((s) => (
                    <div key={s} className="relative z-10 flex flex-col items-center gap-2">
                      <div className={`size-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${formStep === s
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-110'
                        : formStep > s ? 'bg-green-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                        }`}>
                        {formStep > s ? <span className="material-symbols-outlined text-sm">check</span> : s}
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${formStep === s ? 'text-blue-600' : 'text-slate-400'}`}>
                        {s === 1 ? 'Thông tin' : s === 2 ? 'Biến thể' : 'Kho (SN)'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="min-h-[350px]">
              {/* STEP 1: GENERAL PRODUCT INFO (Always shown in Update mode) */}
              {(formStep === 1 || currentProduct.id) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1 text-left">Tên Sản Phẩm</label>
                    <Input
                      type="text"
                      value={currentProduct.name || ''}
                      onChange={(e) => {
                        const name = e.target.value;
                        const slug = name.toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^\w-]/g, '');
                        setCurrentProduct({ ...currentProduct, name, slug });
                      }}
                      className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white transition-all"
                      placeholder="VD: Laptop Gaming Dell G15"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Đường Dẫn (Slug)</label>
                    <Input
                      type="text"
                      value={currentProduct.slug || ''}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, slug: e.target.value.toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^\w-]/g, '') })}
                      className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white transition-all"
                      placeholder="laptop-gaming-dell-g15"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Thương Hiệu</label>
                    <select
                      value={currentProduct.brandId || ''}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, brandId: e.target.value })}
                      className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:border-blue-500 outline-none transition-all"
                    >
                      <option value="">Chọn thương hiệu</option>
                      {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Danh Mục</label>
                    <select
                      value={currentProduct.categoryId || ''}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, categoryId: e.target.value })}
                      className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:border-blue-500 outline-none transition-all"
                    >
                      <option value="">Chọn danh mục</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5 text-left md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Hình Ảnh (Thumbnail)</label>
                    <div className="flex items-center gap-4">
                      {(currentProduct.thumbnail?.url || currentProduct.thumbnailUrl) && (
                        <div className="shrink-0 size-16 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                          <img src={currentProduct.thumbnail?.url || currentProduct.thumbnailUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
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
                              <p className="text-xs text-slate-500 dark:text-slate-400">SVG, PNG, JPG or GIF (MAX. 5MB)</p>
                            </div>
                          )}
                          <input type="file" className="hidden" accept="image/*" onChange={handleThumbnailUpload} disabled={uploadingThumbnail} />
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 text-left md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Hình Ảnh Sản Phẩm (Gallery)</label>
                    <div className="flex flex-wrap gap-4 mb-2">
                      {currentProduct.images?.map((img, index) => (
                        <div key={img.publicId || index} className="relative w-24 h-24 border rounded overflow-hidden">
                          <img src={img.url} alt="product img" className="w-full h-full object-cover" />
                          <button 
                            type="button"
                            onClick={(e) => { e.preventDefault(); setCurrentProduct({ ...currentProduct, images: currentProduct.images?.filter((_, i) => i !== index) }); }}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                            title="Xóa ảnh"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <Input 
                        type="file" 
                        accept="image/*" 
                        className="w-full bg-transparent text-slate-900 dark:text-white"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const uploadToast = toast.info("Đang tải ảnh lên...", { autoClose: false });
                              const res = await productService.uploadImage(file);
                              if (res.success && res.data) {
                                setCurrentProduct(prev => ({ 
                                  ...prev, 
                                  images: [...(prev.images || []), { url: res.data.url, publicId: res.data.publicId }] 
                                }));
                                toast.success("Tải ảnh lên thành công!");
                              } else {
                                toast.error(res.message || "Lỗi tải ảnh");
                              }
                              toast.dismiss(uploadToast);
                            } catch (error) {
                              console.error(error);
                              toast.error("Lỗi hệ thống khi tải ảnh");
                            }
                          }
                          e.target.value = '';
                        }} 
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 text-left md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Mô tả sản phẩm</label>
                    <Textarea
                      rows={3}
                      value={currentProduct.description || ''}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setCurrentProduct({ ...currentProduct, description: e.target.value })}
                      className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus-visible:ring-1 focus-visible:ring-blue-500 outline-none transition-all resize-none"
                      placeholder="Nhập mô tả chi tiết về sản phẩm..."
                    />
                  </div>
                  <div className="md:col-span-2 pt-2 text-left">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`size-5 rounded border flex items-center justify-center transition-all ${currentProduct.isActive ? 'bg-blue-600 border-blue-600' : 'border-slate-300 dark:border-slate-600'}`}>
                        {currentProduct.isActive && <span className="material-symbols-outlined text-white text-xs text-left">check</span>}
                      </div>
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={currentProduct.isActive === true || currentProduct.isActive === 'true' || currentProduct.isActive === undefined}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, isActive: e.target.checked })}
                      />
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 group-hover:text-blue-600 transition-colors">Hoạt Động Kinh Doanh</span>
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 2: VARIANT INFO (Only for New Product) */}
              {!currentProduct.id && formStep === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Mã SKU (Bắt buộc)</label>
                    <Input
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white uppercase transition-all"
                      placeholder="DELL-G15-01"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Mã Vạch (Barcode)</label>
                    <Input
                      type="text"
                      value={barcode}
                      onChange={(e) => setBarcode(e.target.value)}
                      className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white transition-all"
                      placeholder="Quét mã vạch..."
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Giá Bán ($)</label>
                    <Input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                      className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Số Lượng Nhập Kho (Stock)</label>
                    <Input
                      type="number"
                      value={tempStockQty}
                      onChange={(e) => setTempStockQty(parseInt(e.target.value) || 0)}
                      className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white font-bold text-blue-600 transition-all font-bold text-blue-600"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: SERIAL NUMBERS (Only for New Product) */}
              {!currentProduct.id && formStep === 3 && (
                <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="bg-amber-50 dark:bg-amber-900/10 p-5 rounded-xl border border-amber-100 dark:border-amber-800 flex gap-4 text-left">
                    <span className="material-symbols-outlined text-amber-500">inventory_2</span>
                    <div>
                      <p className="text-sm font-bold text-amber-900 dark:text-amber-200">Giai đoạn nhập SN máy</p>
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                        Sản phẩm này yêu cầu quản lý theo Serial Number. Bạn đang nhập <strong>{tempStockQty}</strong> sản phẩm. Vui lòng nhập đúng <strong>{tempStockQty}</strong> mã SN.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Danh sách Serial Numbers</label>
                    <Textarea
                      rows={6}
                      value={serialNumbers}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setSerialNumbers(e.target.value)}
                      className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus-visible:ring-1 focus-visible:ring-blue-500 outline-none font-mono text-sm leading-6 transition-all resize-none"
                      placeholder={"Nhập mỗi SN một dòng...\nVD: DELL-G15-2024-X1\nDELL-G15-2024-X2..."}
                    />
                    <p className="text-[10px] text-slate-400 italic mt-2">Mẹo: Bạn có thể sử dụng máy quét mã vạch để bắn liên tiếp các mã SN vào đây.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-8 mt-8 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="ghost"
                onClick={() => {
                  if (formStep === 1 || !!currentProduct.id) setIsModalOpen(false);
                  else setFormStep(s => s - 1);
                }}
                className="px-6 py-2.5 rounded-lg text-slate-600 font-bold hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors flex items-center gap-2"
              >
                {(formStep === 1 || !!currentProduct.id) ? 'Hủy' : (
                  <>
                    <span className="material-symbols-outlined text-lg">arrow_back</span>
                    Trở Lại
                  </>
                )}
              </Button>
              <Button
                variant="default"
                onClick={() => {
                  if (currentProduct.id || formStep === 3) handleSave();
                  else setFormStep(s => s + 1);
                }}
                className={`px-8 py-2.5 rounded-lg font-bold text-white transition-all shadow-lg flex items-center gap-2 ${(currentProduct.id || formStep === 3) ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                {(currentProduct.id || formStep === 3) ? 'Cập Nhật & Lưu' : 'Tiếp Theo'}
                {!currentProduct.id && formStep < 3 && <span className="material-symbols-outlined text-lg">arrow_forward</span>}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
