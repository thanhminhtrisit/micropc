import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { warrantyService, type WarrantyPolicyDTO } from '@/features/warranty/services/WarrantyService';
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
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { brandService } from '@/features/catalog/services/BrandService';

export default function AdminWarrantyPolicyPage() {
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const size = 10;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPolicy, setCurrentPolicy] = useState<Partial<WarrantyPolicyDTO>>({});

    const queryClient = useQueryClient();

    const { data: response, isLoading } = useQuery({
        queryKey: ['adminWarrantyPolicies', search, page],
        queryFn: () => warrantyService.getPoliciesAdmin({
            search: search || undefined,
            page,
            size
        }),
    });

    const { data: brandsResponse } = useQuery({
        queryKey: ['brands'],
        queryFn: () => brandService.getAllBrands(),
    });
    const brands = brandsResponse?.success ? brandsResponse.data : [];

    const createMutation = useMutation({
        mutationFn: (body: Partial<WarrantyPolicyDTO>) => warrantyService.createPolicy(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyPolicies'] });
            setIsModalOpen(false);
            toast.success('Thêm chính sách thành công!');
        },
        onError: () => toast.error('Lỗi khi thêm chính sách')
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, body }: { id: string, body: Partial<WarrantyPolicyDTO> }) =>
            warrantyService.updatePolicy(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyPolicies'] });
            setIsModalOpen(false);
            toast.success('Cập nhật chính sách thành công!');
        },
        onError: () => toast.error('Lỗi khi cập nhật chính sách')
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => warrantyService.deletePolicy(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyPolicies'] });
            toast.success('Xóa chính sách thành công!');
        },
        onError: () => toast.error('Lỗi khi xóa chính sách')
    });

    const handleSave = () => {
        if (!currentPolicy.name || !currentPolicy.provider || !currentPolicy.durationMonths || !currentPolicy.brandId) {
            toast.warning('Vui lòng điền đầy đủ các thông tin bắt buộc (bao gồm Thương hiệu)');
            return;
        }

        if (currentPolicy.id) {
            updateMutation.mutate({ id: currentPolicy.id, body: currentPolicy });
        } else {
            createMutation.mutate(currentPolicy);
        }
    };

    const handleDelete = (id: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa chính sách này không?')) {
            deleteMutation.mutate(id);
        }
    };

    const policies = response?.success && response.data?.content ? response.data.content : [];
    const totalPages = response?.success && response.data?.totalPages ? response.data.totalPages : 0;

    return (
        <div className="p-8 w-full max-w-[1200px] mx-auto animate-in fade-in">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
                <div className="flex flex-col gap-1">
                    <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Chính Sách Bảo Hành</h1>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Quản lý các gói chính sách bảo hành của cửa hàng & Hãng.</p>
                </div>
                <Button
                    onClick={() => {
                        setCurrentPolicy({});
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent-blue)] text-white font-bold text-sm shadow-lg hover:bg-blue-600 transition-all h-auto"
                >
                    <span className="material-symbols-outlined text-lg">add</span>
                    Thêm Chính Sách Mới
                </Button>
            </div>

            {/* Search Bar */}
            <form onSubmit={(e) => { e.preventDefault(); setPage(0); }} className="mb-6 flex gap-2">
                <div className="relative flex-1 max-w-md">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    <Input
                        type="text"
                        placeholder="Tìm theo Tên Gói hoặc NCC..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-colors h-auto"
                    />
                </div>
                <Button type="submit" className="px-6 py-2 bg-[var(--accent-blue)] text-white rounded-lg font-medium shadow hover:bg-blue-600 transition-colors h-auto">
                    Tìm Kiếm
                </Button>
            </form>

            <div className="bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden relative min-h-[400px]">
                {isLoading && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 flex items-center justify-center z-10 backdrop-blur-[1px]">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}

                <Table className="w-full text-left border-collapse">
                    <TableHeader>
                        <TableRow className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tên Gói & NCC</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Thương Hiệu</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Thời Gian</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Điều Khoản</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Thao Tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {policies.map((p: WarrantyPolicyDTO) => (
                            <TableRow key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <TableCell className="px-6 py-4">
                                    <p className="font-semibold text-slate-900 dark:text-white">{p.name}</p>
                                    <p className="text-xs text-slate-500">{p.provider}</p>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                        {brands.find(b => b.id === p.brandId)?.name || p.brandId || '---'}
                                    </span>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                                        <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                                        {p.durationMonths} tháng
                                    </span>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 max-w-sm" title={p.terms}>{p.terms}</p>
                                </TableCell>
                                <TableCell className="px-6 py-4 text-right space-x-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                            setCurrentPolicy(p);
                                            setIsModalOpen(true);
                                        }}
                                        className="p-2 text-slate-400 hover:text-[var(--accent-blue)] bg-slate-50 hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-blue-900/20 rounded-lg transition-colors w-10 h-10"
                                    >
                                        <span className="material-symbols-outlined text-sm">edit</span>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(p.id!)}
                                        className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-900/20 rounded-lg transition-colors w-10 h-10"
                                    >
                                        <span className="material-symbols-outlined text-sm">delete</span>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {policies.length === 0 && !isLoading && (
                            <TableRow>
                                <TableCell colSpan={4} className="px-6 py-8 text-center text-slate-500">Chưa có chính sách bảo hành nào.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="mt-6 flex justify-center gap-2">
                    <Button
                        variant="outline"
                        onClick={() => setPage(p => Math.max(0, p - 1))}
                        disabled={page === 0}
                        className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50 text-slate-600 dark:text-slate-400 h-auto"
                    >
                        Trước
                    </Button>
                    <span className="px-4 py-2 text-slate-600 dark:text-slate-400 font-medium">
                        Trang {page + 1} / {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                        disabled={page === totalPages - 1}
                        className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50 text-slate-600 dark:text-slate-400 h-auto"
                    >
                        Sau
                    </Button>
                </div>
            )}

            {/* Modal Create/Edit */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl w-[500px] border border-slate-200 dark:border-slate-800">
                        <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
                            {currentPolicy.id ? 'Cập Nhật Chính Sách' : 'Thêm Chính Sách Mới'}
                        </h2>

                        <div className="flex flex-col gap-4 mb-6">
                            <div>
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Tên Chính Sách</label>
                                <Input
                                    type="text"
                                    value={currentPolicy.name || ''}
                                    onChange={(e) => setCurrentPolicy({ ...currentPolicy, name: e.target.value })}
                                    className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                    placeholder="Vd: Bảo Hành Mở Rộng 2 Năm"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Thương Hiệu</label>
                                <Select
                                    value={currentPolicy.brandId || ''}
                                    onValueChange={(val) => setCurrentPolicy({ ...currentPolicy, brandId: val || undefined })}
                                >
                                    <SelectTrigger className="w-full h-auto py-2 bg-transparent border-slate-300 dark:border-slate-700">
                                        <SelectValue placeholder="Chọn thương hiệu áp dụng...">
                                            {brands.find(b => b.id === currentPolicy.brandId)?.name}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {brands.map(brand => (
                                            <SelectItem key={brand.id} value={brand.id}>
                                                {brand.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Nhà Cung Cấp</label>
                                    <Input
                                        type="text"
                                        value={currentPolicy.provider || ''}
                                        onChange={(e) => setCurrentPolicy({ ...currentPolicy, provider: e.target.value })}
                                        className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                        placeholder="Vd: Dell Vietnam"
                                    />
                                </div>

                                <div className="w-1/3">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Thời Gian (Tháng)</label>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={currentPolicy.durationMonths || ''}
                                        onChange={(e) => setCurrentPolicy({ ...currentPolicy, durationMonths: parseInt(e.target.value) || 0 })}
                                        className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Điều Khoản</label>
                                <Textarea
                                    rows={4}
                                    value={currentPolicy.terms || ''}
                                    onChange={(e) => setCurrentPolicy({ ...currentPolicy, terms: e.target.value })}
                                    className="w-full px-4 py-2 rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors resize-none"
                                    placeholder="Nội dung điều khoản bảo hành..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <Button
                                variant="ghost"
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 h-auto rounded text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                                Hủy
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={createMutation.isPending || updateMutation.isPending}
                                className="px-4 py-2 h-auto rounded bg-[var(--accent-blue)] text-white font-medium hover:bg-blue-600 shadow disabled:opacity-50 flex items-center gap-2"
                            >
                                {(createMutation.isPending || updateMutation.isPending) && (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                )}
                                Lưu Chính Sách
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
