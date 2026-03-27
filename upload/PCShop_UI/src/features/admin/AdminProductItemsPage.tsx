import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { variantService } from '@/features/catalog/services/VariantService';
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
import { Textarea } from "@/components/ui/textarea";

export default function AdminProductItemsPage() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const size = 10;

    // Fulfill Order States
    const [isPackingModalOpen, setIsPackingModalOpen] = useState(false);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [orderId, setOrderId] = useState('');
    const [serialNumbersText, setSerialNumbersText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { data: response, isLoading } = useQuery({
        queryKey: ['adminProductItems', search, page],
        queryFn: () => variantService.getProductItems({
            search: search || undefined,
            page,
            size
        }),
    });

    const items = response?.success && response.data?.content ? response.data.content : [];
    const totalPages = response?.success && response.data?.totalPages ? response.data.totalPages : 0;

    const handleFulfill = async () => {
        if (!orderId.trim()) {
            toast.warn("Vui lòng nhập Mã Đơn Hàng!");
            return;
        }
        if (!serialNumbersText.trim()) {
            toast.warn("Vui lòng nhập ít nhất một số Serial!");
            return;
        }

        setIsSubmitting(true);
        try {
            const sns = serialNumbersText.split('\n').filter(s => s.trim() !== '');
            const res = await productService.fulfillOrder({
                orderId: orderId.trim(),
                serialNumbers: sns
            });

            if (res.success) {
                toast.success("Đóng gói & Xuất kho thành công!");
                setIsPackingModalOpen(false);
                setSerialNumbersText('');
                setOrderId('');
                queryClient.invalidateQueries({ queryKey: ['adminProductItems'] });
            } else {
                toast.error("Lỗi: " + (res.message || "Không thể xử lý đơn hàng"));
            }
        } catch (err: any) {
            console.error(err);
            toast.error(err.response?.data?.message || "Đã có lỗi xảy ra. Kiểm tra lại mã Serial hoặc Mã đơn.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReturn = async () => {
        if (!serialNumbersText.trim()) {
            toast.warn("Vui lòng nhập ít nhất một số Serial cần hoàn trả!");
            return;
        }

        setIsSubmitting(true);
        try {
            const sns = serialNumbersText.split('\n').filter(s => s.trim() !== '');
            const res = await productService.returnOrder({
                orderId: orderId.trim() || undefined,
                serialNumbers: sns
            });

            if (res.success) {
                toast.success("Hoàn trả hàng thành công! Tồn kho đã được cập nhật.");
                setIsReturnModalOpen(false);
                setSerialNumbersText('');
                setOrderId('');
                queryClient.invalidateQueries({ queryKey: ['adminProductItems'] });
                queryClient.invalidateQueries({ queryKey: ['adminProductVariants'] });
            } else {
                toast.error("Lỗi: " + (res.message || "Không thể xử lý hoàn trả"));
            }
        } catch (err: any) {
            console.error(err);
            toast.error(err.response?.data?.message || "Đã có lỗi xảy ra khi xử lý hoàn trả.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'IN_STOCK': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">Trong Kho</span>;
            case 'SOLD': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Đã Bán</span>;
            case 'WARRANTY': return <span className="px-2 py-1 text-xs font-semibold rounded-md bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800">Đang Bảo Hành</span>;
            default: return null;
        }
    };

    return (
        <div className="p-8 w-full max-w-[1200px] mx-auto animate-in fade-in">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Cụ Thể Thiết Bị (Serial Numbers)</h1>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Kiểm tra trạng thái của từng thiết bị cụ thể thuộc các biến thể.</p>
                </div>
                <div className="flex gap-3">
                    <Button
                        onClick={() => setIsReturnModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white transition-all font-bold text-sm shadow-lg shadow-orange-900/20 h-auto"
                    >
                        <span className="material-symbols-outlined text-lg">pnp_only</span>
                        Hoàn Trả Hàng
                    </Button>
                    <Button
                        onClick={() => setIsPackingModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-all font-bold text-sm shadow-lg shadow-blue-900/20 h-auto"
                    >
                        <span className="material-symbols-outlined text-lg">package_2</span>
                        Đóng gói & Xuất kho
                    </Button>
                </div>
            </div>

            {/* Search Bar */}
            <form onSubmit={(e) => { e.preventDefault(); setPage(0); }} className="mb-6 flex gap-2">
                <div className="relative flex-1 max-w-md">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    <Input
                        type="text"
                        placeholder="Tìm theo Serial / SKU / Mã Đơn..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white h-auto"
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
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Serial Number</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Biến Thể Sản Phẩm</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Trạng Thái</TableHead>
                            <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mã Đơn Hàng</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {items.map((pi) => (
                            <TableRow key={pi.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <TableCell className="px-6 py-4">
                                    <code className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 rounded text-sm whitespace-nowrap font-bold">{pi.serialNumber}</code>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    {/* Dùng productVariantName được trả về từ Backend DTO mới thêm */}
                                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{pi.productVariantName}</p>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    {getStatusBadge(pi.status)}
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    {pi.orderId ? (
                                        <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">{pi.orderId}</span>
                                    ) : (
                                        <span className="text-sm text-slate-400 italic">Chưa bán</span>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                        {!isLoading && items.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="px-6 py-8 text-center text-slate-500">
                                    {search ? `Không tìm thấy thiết bị nào khớp với từ khóa "${search}".` : "Không có dữ liệu thiết bị."}
                                </TableCell>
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

            {/* Return Modal */}
            {isReturnModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-2xl w-full max-w-lg transform animate-in zoom-in-95 duration-300">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="size-12 rounded-2xl bg-orange-500/10 flex items-center justify-center">
                                <span className="material-symbols-outlined text-orange-500 text-3xl">assignment_return</span>
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-slate-900 dark:text-white">Hoàn trả hàng</h2>
                                <p className="text-xs text-slate-500 italic">Nhập SN để đưa hàng về trạng thái Trong Kho & Hủy bảo hành.</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Mã Đơn Hàng (Tùy chọn)</label>
                                <Input
                                    type="text"
                                    value={orderId}
                                    onChange={(e) => setOrderId(e.target.value)}
                                    placeholder="Mã đơn nếu có"
                                    className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800 p-4 text-sm text-slate-900 dark:text-white font-bold h-auto"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Danh sách Serial Numbers cần hoàn</label>
                                <Textarea
                                    rows={5}
                                    value={serialNumbersText}
                                    onChange={(e) => setSerialNumbersText(e.target.value)}
                                    placeholder={"Mỗi mã Serial nằm trên một dòng..."}
                                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none font-mono resize-none"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 mt-10">
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setIsReturnModalOpen(false);
                                    setOrderId('');
                                    setSerialNumbersText('');
                                }}
                                className="flex-1 py-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all h-auto"
                            >
                                Đóng
                            </Button>
                            <Button
                                onClick={handleReturn}
                                disabled={isSubmitting}
                                className="flex-[2] py-4 rounded-2xl bg-orange-600 text-white font-bold hover:bg-orange-500 shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 h-auto"
                            >
                                {isSubmitting ? (
                                    <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <span className="material-symbols-outlined text-xl">keyboard_return</span>
                                        Xác nhận Hoàn trả
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Packing Modal (Fulfill Order) */}
            {isPackingModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-2xl w-full max-w-lg transform animate-in zoom-in-95 duration-300">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="size-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                                <span className="material-symbols-outlined text-blue-500 text-3xl">inventory_2</span>
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-slate-900 dark:text-white">Đóng gói & Xuất kho</h2>
                                <p className="text-xs text-slate-500 italic">Xác nhận Serial Number để bàn giao đơn hàng.</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Mã Đơn Hàng (Order ID)</label>
                                <Input
                                    type="text"
                                    value={orderId}
                                    onChange={(e) => setOrderId(e.target.value)}
                                    placeholder="VD: ORD-12345"
                                    className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800 p-4 text-sm text-slate-900 dark:text-white font-bold h-auto"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Danh sách Serial Numbers</label>
                                <Textarea
                                    rows={5}
                                    value={serialNumbersText}
                                    onChange={(e) => setSerialNumbersText(e.target.value)}
                                    placeholder={"Mỗi mã Serial nằm trên một dòng...\nDELL-X1\nGPU-992-ABC"}
                                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono resize-none"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 mt-10">
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setIsPackingModalOpen(false);
                                    setOrderId('');
                                    setSerialNumbersText('');
                                }}
                                className="flex-1 py-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all h-auto"
                            >
                                Hủy bỏ
                            </Button>
                            <Button
                                onClick={handleFulfill}
                                disabled={isSubmitting}
                                className="flex-[2] py-4 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 h-auto"
                            >
                                {isSubmitting ? (
                                    <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <span className="material-symbols-outlined text-xl">verified</span>
                                        Xác nhận Xuất kho
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
