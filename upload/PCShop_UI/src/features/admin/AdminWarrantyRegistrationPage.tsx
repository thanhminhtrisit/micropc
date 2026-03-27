import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { warrantyService, type WarrantyRegistrationDTO, type WarrantyPolicyDTO } from '@/features/warranty/services/WarrantyService';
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

export default function AdminWarrantyRegistrationPage() {
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const size = 10;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentRegistration, setCurrentRegistration] = useState<Partial<WarrantyRegistrationDTO>>({});

    const queryClient = useQueryClient();

    const { data: response, isLoading } = useQuery({
        queryKey: ['adminWarrantyRegistrations', search, page],
        queryFn: () => warrantyService.getRegistrationsAdmin({
            search: search || undefined,
            page,
            size
        }),
    });

    const createMutation = useMutation({
        mutationFn: (body: Partial<WarrantyRegistrationDTO>) => warrantyService.createRegistration(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyRegistrations'] });
            setIsModalOpen(false);
            toast.success('Kích hoạt bảo hành thành công!');
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Lỗi khi kích hoạt bảo hành');
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, body }: { id: string, body: Partial<WarrantyRegistrationDTO> }) =>
            warrantyService.updateRegistration(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyRegistrations'] });
            setIsModalOpen(false);
            toast.success('Cập nhật đăng ký thành công!');
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Lỗi khi cập nhật đăng ký');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => warrantyService.deleteRegistration(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyRegistrations'] });
            toast.success('Xóa đăng ký thành công!');
        },
        onError: () => toast.error('Lỗi khi xóa đăng ký')
    });

    const handleSave = () => {
        if (!currentRegistration.customerPhone || !currentRegistration.serialNumber || !currentRegistration.warrantyPolicyId) {
            toast.warning('Vui lòng điền đầy đủ các thông tin bắt buộc (*)');
            return;
        }

        if (currentRegistration.id) {
            updateMutation.mutate({ id: currentRegistration.id, body: currentRegistration });
        } else {
            createMutation.mutate(currentRegistration);
        }
    };

    const handleDelete = (id: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa đăng ký bảo hành này không?')) {
            deleteMutation.mutate(id);
        }
    };

    const registrations = response?.success && response.data?.content ? response.data.content : [];
    const totalPages = response?.success && response.data?.totalPages ? response.data.totalPages : 0;

    // Load all warranty policies for the dropdown in the modal
    const { data: policiesResponse } = useQuery({
        queryKey: ['warrantyPoliciesForSelect'],
        queryFn: () => warrantyService.getPoliciesAdmin({ page: 0, size: 100 }),
    });
    const allPolicies: WarrantyPolicyDTO[] = policiesResponse?.success && policiesResponse.data?.content
        ? policiesResponse.data.content : [];


    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'ACTIVE': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Đang hiệu lực</span>;
            case 'EXPIRED': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400">Đã hết hạn</span>;
            case 'CANCELLED': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Đã hủy</span>;
            default: return null;
        }
    };

    return (
        <div className="p-8 w-full max-w-[1200px] mx-auto animate-in fade-in">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
                <div className="flex flex-col gap-1">
                    <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Đăng Ký Bảo Hành</h1>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Quản lý kích hoạt bảo hành theo thiết bị đã bán.</p>
                </div>
                <Button
                    onClick={() => {
                        setCurrentRegistration({
                            status: 'ACTIVE',
                            activationDate: new Date().toISOString().slice(0, 16),
                            expirationDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 16)
                        });
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent-blue)] text-white font-bold text-sm shadow-lg hover:bg-blue-600 transition-all h-auto"
                >
                    <span className="material-symbols-outlined text-lg">verified_user</span>
                    Kích Hoạt Bảo Hành Mới
                </Button>
            </div>

            {/* Search Bar */}
            <form onSubmit={(e) => { e.preventDefault(); setPage(0); }} className="mb-6 flex gap-2">
                <div className="relative flex-1 max-w-md">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    <Input
                        type="text"
                        placeholder="Tìm SĐT KH, Tên, SN..."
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
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Khách Mua</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Serial Number</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Chính Sách</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Hiệu Lực</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Trạng Thái</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Thao Tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {registrations.map((r: WarrantyRegistrationDTO) => (
                            <TableRow key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <TableCell className="px-6 py-4">
                                    <p className="font-semibold text-slate-900 dark:text-white">{r.customerPhone}</p>
                                    <p className="text-xs text-slate-500 truncate max-w-[200px]" title={r.productVariantId}>{r.productVariantId}</p>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <code className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 rounded text-sm whitespace-nowrap">{r.serialNumber}</code>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <span className="text-sm text-slate-700 dark:text-slate-300">{r.warrantyPolicyName || r.warrantyPolicyId}</span>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <p className="text-xs text-slate-500">Từ: {new Date(r.activationDate).toLocaleDateString()}</p>
                                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Đến: {new Date(r.expirationDate).toLocaleDateString()}</p>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    {getStatusBadge(r.status)}
                                </TableCell>
                                <TableCell className="px-6 py-4 text-right space-x-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                            setCurrentRegistration(r);
                                            setIsModalOpen(true);
                                        }}
                                        className="p-2 text-slate-400 hover:text-[var(--accent-blue)] bg-slate-50 hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-blue-900/20 rounded-lg transition-colors h-10 w-10"
                                    >
                                        <span className="material-symbols-outlined text-sm">edit</span>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(r.id!)}
                                        className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-900/20 rounded-lg transition-colors h-10 w-10"
                                    >
                                        <span className="material-symbols-outlined text-sm">delete</span>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {registrations.length === 0 && !isLoading && (
                            <TableRow>
                                <TableCell colSpan={6} className="px-6 py-8 text-center text-slate-500">Chưa có máy nào được đăng ký bảo hành.</TableCell>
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
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl w-[600px] border border-slate-200 dark:border-slate-800">
                        <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
                            {currentRegistration.id ? 'Cập Nhật Kích Hoạt Bảo Hành' : 'Kích Hoạt Bảo Hành Mới'}
                        </h2>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="col-span-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Số Điện Thoại *</label>
                                <Input
                                    type="tel"
                                    value={currentRegistration.customerPhone || ''}
                                    onChange={(e) => setCurrentRegistration({ ...currentRegistration, customerPhone: e.target.value })}
                                    className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                                    Serial Number <span className="text-red-500">*</span>
                                    <span className="ml-2 text-xs font-normal text-slate-400">(Server tự tra Product Variant từ SN này)</span>
                                </label>
                                <Input
                                    type="text"
                                    value={currentRegistration.serialNumber || ''}
                                    onChange={(e) => setCurrentRegistration({ ...currentRegistration, serialNumber: e.target.value })}
                                    className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                    placeholder="Vd: ASUS-11001010101"
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                                    Chính Sách Bảo Hành <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={currentRegistration.warrantyPolicyId || ''}
                                    onChange={(e) => setCurrentRegistration({ ...currentRegistration, warrantyPolicyId: e.target.value })}
                                    className="w-full px-4 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-blue)]"
                                >
                                    <option value="">-- Chọn chính sách --</option>
                                    {allPolicies.map((p: WarrantyPolicyDTO) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} ({p.provider} · {p.durationMonths} tháng)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-span-1">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Ngày Kích Hoạt</label>
                                <Input
                                    type="datetime-local"
                                    value={currentRegistration.activationDate || ''}
                                    onChange={(e) => setCurrentRegistration({ ...currentRegistration, activationDate: e.target.value })}
                                    className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Ngày Hết Hạn</label>
                                <Input
                                    type="datetime-local"
                                    value={currentRegistration.expirationDate || ''}
                                    onChange={(e) => setCurrentRegistration({ ...currentRegistration, expirationDate: e.target.value })}
                                    className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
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
                                Lưu Kích Hoạt
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
