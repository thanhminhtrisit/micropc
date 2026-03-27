import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { warrantyService, type WarrantyTicketDTO } from '@/features/warranty/services/WarrantyService';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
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

export default function AdminWarrantyTicketPage() {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const size = 10;

    const queryClient = useQueryClient();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentTicket, setCurrentTicket] = useState<Partial<WarrantyTicketDTO>>({});

    const { data: response, isLoading } = useQuery({
        queryKey: ['adminWarrantyTickets', search, page],
        queryFn: () => warrantyService.getTicketsAdmin({
            search: search || undefined,
            page,
            size
        }),
    });

    const createMutation = useMutation({
        mutationFn: (body: Partial<WarrantyTicketDTO>) => warrantyService.createTicket(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyTickets'] });
            setIsModalOpen(false);
            toast.success('Tạo phiếu tiếp nhận thành công!');
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (err: any) => toast.error(err.response?.data?.message || 'Lỗi khi tạo phiếu')
    });


    const assignMutation = useMutation({
        mutationFn: ({ id, technicianId }: { id: string, technicianId: string }) =>
            warrantyService.assignTechnician(id, technicianId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyTickets'] });
            toast.success('Đã tiếp nhận thành công!');
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (err: any) => toast.error(err.response?.data?.message || 'Lỗi khi tiếp nhận')
    });

    const handleCreate = () => {
        if (!currentTicket.customerPhone || !currentTicket.issueDescription) {
            toast.warning('Vui lòng điền đầy đủ thông tin bắt buộc');
            return;
        }
        createMutation.mutate({
            ...currentTicket,
            status: 'RECEIVED',
            requestDate: new Date().toISOString()
        });
    };

    const tickets = response?.success && response.data?.content ? response.data.content : [];
    const totalPages = response?.success && response.data?.totalPages ? response.data.totalPages : 0;


    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'RECEIVED': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">Đã tiếp nhận</span>;
            case 'CHECKING': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Đang kiểm tra</span>;
            case 'REPAIRING': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Đang sửa chữa</span>;
            case 'FIXED': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400">Đã sửa xong</span>;
            case 'DELIVERED': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Đã trả khách</span>;
            case 'REJECTED': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400">Từ chối BH</span>;
            default: return null;
        }
    };

    return (
        <div className="p-8 w-full max-w-[1200px] mx-auto animate-in fade-in">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
                <div className="flex flex-col gap-1">
                    <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Phiếu Bảo Hành</h1>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Quản lý các phiếu tiếp nhận bảo hành, sửa chữa dịch vụ.</p>
                </div>
                <Button
                    onClick={() => {
                        setCurrentTicket({ repairType: 'WARRANTY_FREE' });
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent-blue)] text-white font-bold text-sm shadow-lg hover:bg-blue-600 transition-all h-auto"
                >
                    <span className="material-symbols-outlined text-lg">add</span>
                    Tạo Phiếu Tiếp Nhận
                </Button>
            </div>

            {/* Search Bar */}
            <form onSubmit={(e) => { e.preventDefault(); setPage(0); }} className="mb-6 flex gap-2">
                <div className="relative flex-1 max-w-md">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    <Input
                        type="text"
                        placeholder="Tìm Phiếu, Tên, Số điện thoại..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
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
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mã Phiếu</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Khách Hàng</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tình Trạng Máy (KH báo)</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Phân Loại</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Trạng Thái</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Thao Tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {tickets.map((t: WarrantyTicketDTO) => (
                            <TableRow key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <TableCell className="px-6 py-4">
                                    <p className="font-semibold text-slate-900 dark:text-white">{t.id}</p>
                                    <p className="text-xs text-slate-500">{new Date(t.requestDate).toLocaleDateString()}</p>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <p className="text-sm font-medium text-slate-900 dark:text-white">{t.customerName}</p>
                                    <p className="text-xs text-slate-500">{t.customerPhone}</p>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2 max-w-[250px]" title={t.issueDescription}>{t.issueDescription}</p>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    {t.repairType === 'WARRANTY_FREE' ? (
                                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Bảo hành miễn phí</span>
                                    ) : (
                                        <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Sửa chữa dịch vụ</span>
                                    )}
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    {getStatusBadge(t.status)}
                                </TableCell>
                                <TableCell className="px-6 py-4 text-right">
                                    <div className="flex gap-2 justify-end">
                                        {t.status === 'RECEIVED' && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    const userId = localStorage.getItem('userId') || 'mock-technician-id';
                                                    assignMutation.mutate({ id: t.id, technicianId: userId });
                                                }}
                                                className="text-xs font-semibold px-2 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 h-auto"
                                            >
                                                KTV Tiếp Nhận
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => navigate(`/admin/warranty/tickets/${t.id}`)}
                                            className="text-xs font-medium text-[var(--accent-blue)] hover:underline px-2 py-1 h-auto"
                                        >
                                            Chi tiết
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {tickets.length === 0 && !isLoading && (
                            <TableRow>
                                <TableCell colSpan={6} className="px-6 py-8 text-center text-slate-500">Chưa có phiếu bảo hành nào.</TableCell>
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
            {/* Modal Create Ticket */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl w-[600px] border border-slate-200 dark:border-slate-800">
                        <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Tạo Phiếu Tiếp Nhận Bảo Hành</h2>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="col-span-1">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">SĐT Khách Hàng *</label>
                                <Input
                                    type="text"
                                    value={currentTicket.customerPhone || ''}
                                    onChange={(e) => setCurrentTicket({ ...currentTicket, customerPhone: e.target.value })}
                                    className="w-full bg-transparent text-slate-900 dark:text-white"
                                    placeholder="Tìm theo SĐT để liên kết..."
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Tên Khách Hàng</label>
                                <Input
                                    type="text"
                                    value={currentTicket.customerName || ''}
                                    onChange={(e) => setCurrentTicket({ ...currentTicket, customerName: e.target.value })}
                                    className="w-full bg-transparent text-slate-900 dark:text-white"
                                />
                            </div>

                            <div className="col-span-1">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Phân Loại</label>
                                <select
                                    value={currentTicket.repairType || 'WARRANTY_FREE'}
                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                    onChange={(e) => setCurrentTicket({ ...currentTicket, repairType: e.target.value as any })}
                                    className="w-full px-4 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-blue)]"
                                >
                                    <option value="WARRANTY_FREE">Bảo hành miễn phí</option>
                                    <option value="PAID_REPAIR">Sửa chữa dịch vụ</option>
                                </select>
                            </div>

                            <div className="col-span-1">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Mã Đăng Ký (Nếu có)</label>
                                <Input
                                    type="text"
                                    value={currentTicket.registrationId || ''}
                                    onChange={(e) => setCurrentTicket({ ...currentTicket, registrationId: e.target.value })}
                                    className="w-full bg-transparent text-slate-900 dark:text-white"
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Mô Tả Lỗi *</label>
                                <Textarea
                                    rows={3}
                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                    onChange={(e: any) => setCurrentTicket({ ...currentTicket, issueDescription: e.target.value })}
                                    className="w-full px-4 py-2 rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors resize-none"
                                    placeholder="Khách báo lỗi gì?"
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Ghi Chú Ngoại Quan</label>
                                <Input
                                    type="text"
                                    value={currentTicket.appearanceNote || ''}
                                    onChange={(e) => setCurrentTicket({ ...currentTicket, appearanceNote: e.target.value })}
                                    className="w-full bg-transparent text-slate-900 dark:text-white"
                                    placeholder="Máy trầy xước, móp méo..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <Button
                                variant="ghost"
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 h-auto rounded text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                                Hủy
                            </Button>
                            <Button
                                onClick={handleCreate}
                                disabled={createMutation.isPending}
                                className="px-4 py-2 h-auto rounded bg-[var(--accent-blue)] text-white font-medium hover:bg-blue-600 shadow disabled:opacity-50 flex items-center gap-2"
                            >
                                {createMutation.isPending && (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                )}
                                Tạo Phiếu
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
