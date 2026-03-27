import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService, type CategoryDTO } from '@/features/catalog/services/CategoryService';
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

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();

  // Pagination & Search states
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Partial<CategoryDTO>>({});

  // Data Fetching with React Query
  const { data: categoriesData, isLoading: loading } = useQuery({
    queryKey: ['adminCategories', search, page, size],
    queryFn: () => categoryService.getAdminCategories({ search, page, size }).then(res => res.data),
  });

  const categories = categoriesData?.content || [];
  const totalPages = categoriesData?.totalPages || 0;

  // Mutations
  const saveMutation = useMutation({
    mutationFn: (data: Partial<CategoryDTO>) => data.id
      ? categoryService.updateCategory(data.id, data)
      : categoryService.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      setIsModalOpen(false);
      toast.success('Lưu danh mục thành công!');
    },
    onError: (err) => {
      console.error('Failed to save category', err);
      toast.error('Lưu danh mục thất bại!');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoryService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      toast.success('Xóa danh mục thành công!');
    },
    onError: (err) => {
      console.error('Failed to delete category', err);
      toast.error('Xóa danh mục thất bại!');
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0); // Reset to first page on new search
  };

  const handleSave = () => {
    saveMutation.mutate(currentCategory);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa danh mục này không?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="p-8 w-full max-w-[1200px] mx-auto">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Quản Lý Danh Mục</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm">Tổ chức sản phẩm một cách logic.</p>
        </div>
        <Button
          onClick={() => { setCurrentCategory({ name: '', isActive: true }); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent-blue)] text-white font-bold text-sm shadow-lg hover:bg-blue-600 transition-all h-auto"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Thêm Danh Mục
        </Button>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-6 flex gap-2">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <Input
            type="text"
            placeholder="Tìm kiếm danh mục..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-colors h-auto"
          />
        </div>
        <Button type="submit" variant="secondary" className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-colors h-auto">
          Tìm Kiếm
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <Table className="w-full border-collapse">
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
              <TableHead className="px-6 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Tên Danh Mục</TableHead>
              <TableHead className="px-6 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Đường Dẫn (Slug)</TableHead>
              <TableHead className="px-6 py-4 text-left text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Trạng Thái</TableHead>
              <TableHead className="px-6 py-4 text-right text-slate-600 dark:text-slate-400 text-xs font-bold uppercase">Thao Tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-slate-500">Đang tải...</TableCell></TableRow>
            ) : categories.map((c) => (
              <TableRow key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <TableCell className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">
                  {c.parentId ? <span className="text-slate-400 mr-2">└─</span> : null}
                  {c.name}
                </TableCell>
                <TableCell className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{c.slug}</TableCell>
                <TableCell className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {c.isActive ? 'Hoạt Động' : 'Ngừng Hoạt Động'}
                  </span>
                </TableCell>
                <TableCell className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Sửa"
                      onClick={() => { setCurrentCategory(c); setIsModalOpen(true); }}
                      className="text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 p-2 rounded-lg transition-colors h-10 w-10"
                    >
                      <span className="material-symbols-outlined text-xl">edit</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Xóa"
                      onClick={() => handleDelete(c.id!)}
                      className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 p-2 rounded-lg transition-colors h-10 w-10"
                    >
                      <span className="material-symbols-outlined text-xl">delete</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {categories.length === 0 && !loading && (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-slate-500">Không tìm thấy danh mục nào.</TableCell></TableRow>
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
              size="sm"
              disabled={page === 0}
              onClick={() => setPage(p => Math.max(0, p - 1))}
              className="px-3 py-1 h-auto rounded border border-slate-200 dark:border-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Trước
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              className="px-3 py-1 h-auto rounded border border-slate-200 dark:border-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Sau
            </Button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl w-[400px] border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
              {currentCategory.id ? 'Cập Nhật Danh Mục' : 'Tạo Danh Mục'}
            </h2>
            <div className="flex flex-col gap-3 mb-4">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tên Danh Mục</label>
              <Input
                type="text"
                value={currentCategory.name || ''}
                onChange={(e) => {
                  const name = e.target.value;
                  const slug = name.toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^\w-]/g, '');
                  setCurrentCategory({ ...currentCategory, name, slug });
                }}
                className="px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                placeholder="Nhập tên danh mục"
              />
            </div>
            <div className="flex flex-col gap-3 mb-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentCategory.isActive || false}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, isActive: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Đang hoạt động</span>
              </label>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="px-4 py-2 h-auto rounded text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">Hủy</Button>
              <Button onClick={handleSave} className="px-4 py-2 h-auto rounded bg-blue-600 hover:text-white text-white font-medium hover:bg-blue-700">Lưu</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
