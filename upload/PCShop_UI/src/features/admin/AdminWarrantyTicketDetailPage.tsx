import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { warrantyService, type WarrantyTicketDTO } from '@/features/warranty/services/WarrantyService';
import { toast } from 'react-toastify';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export default function AdminWarrantyTicketDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [ticket, setTicket] = useState<Partial<WarrantyTicketDTO>>({});

    // Since we don't have a direct GET /id endpoint, we use the fallback created in service
    const { data: response, isLoading } = useQuery({
        queryKey: ['adminWarrantyTicket', id],
        queryFn: () => warrantyService.getTicketById(id!),
        enabled: !!id
    });

    useEffect(() => {
        if (response?.data) {
            setTicket(response.data);
        }
    }, [response]);

    const updateDetailsMutation = useMutation({
        mutationFn: (updates: Partial<WarrantyTicketDTO>) =>
            warrantyService.updateTicketDetails(id!, updates),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyTicket', id] });
            queryClient.invalidateQueries({ queryKey: ['adminWarrantyTickets'] });
            toast.success('Cập nhật chi tiết phiếu thành công!');
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Lỗi cập nhật')
    });

    const handleSave = () => {
        updateDetailsMutation.mutate({
            diagnosis: ticket.diagnosis,
            images: ticket.images,
            quotedPrice: ticket.quotedPrice,
            qcNote: "", // Luôn truyền rỗng theo yêu cầu
            staffNote: ticket.staffNote,
            resolveDate: ticket.resolveDate,
            actualDeliveryDate: ticket.actualDeliveryDate,
            status: ticket.status
        });
    };

    if (isLoading) {
        return <div className="p-8">Đang tải dữ liệu...</div>;
    }

    if (!response?.data) {
        return <div className="p-8">Không tìm thấy phiếu bảo hành.</div>;
    }

    return (
        <div className="p-8 w-full max-w-[1200px] mx-auto animate-in fade-in">
            <div className="flex items-center gap-4 mb-8">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-slate-500 hover:text-slate-900 dark:hover:text-white w-10 h-10">
                    <span className="material-symbols-outlined text-2xl">arrow_back</span>
                </Button>
                <div className="flex flex-col gap-1">
                    <h1 className="text-slate-900 dark:text-white text-3xl font-extrabold tracking-tight">Chi tiết phiếu: {id}</h1>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Chẩn đoán và cập nhật tiến độ công việc.</p>
                </div>
                <div className="ml-auto flex gap-3">
                    <Button
                        onClick={handleSave}
                        disabled={updateDetailsMutation.isPending}
                        className="px-6 py-2.5 rounded-lg bg-[var(--accent-blue)] text-white font-bold text-sm shadow-lg hover:bg-blue-600 transition-all disabled:opacity-50 h-auto"
                    >
                        {updateDetailsMutation.isPending ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Cột trái: Thông tin hiển thị */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col gap-4">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-2 border-b border-slate-100 dark:border-slate-800 pb-2">Thông tin khách hàng & thiết bị</h2>

                    <div>
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Khách Hàng:</span>
                        <p className="font-medium text-slate-900 dark:text-white mt-1">{response.data.customerName || 'N/A'} - {response.data.customerPhone}</p>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Phân Loại:</span>
                        <p className="font-medium text-slate-900 dark:text-white mt-1">
                            {response.data.repairType === 'WARRANTY_FREE' ? 'Bảo Hành Miễn Phí' : 'Sửa Chữa Dịch Vụ Có Phí'}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Tình Trạng KH Báo:</span>
                        <p className="text-slate-700 dark:text-slate-300 mt-1 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm border border-slate-100 dark:border-slate-700">
                            {response.data.issueDescription}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Ngoại Quan Khi Nhận:</span>
                        <p className="font-medium text-slate-900 dark:text-white mt-1">{response.data.appearanceNote || '-'}</p>
                    </div>
                </div>

                {/* Cột phải: Form nhập liệu của kỹ thuật viên */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col gap-5">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-2 border-b border-slate-100 dark:border-slate-800 pb-2">Kỹ thuật & Trạng thái</h2>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-1">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Trạng Thái</label>
                            <select
                                value={ticket.status || ''}
                                onChange={(e) => setTicket({ ...ticket, status: e.target.value as any })}
                                className="w-full px-4 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-blue)]"
                            >
                                <option value="RECEIVED">Đã tiếp nhận (RECEIVED)</option>
                                <option value="CHECKING">Đang kiểm tra (CHECKING)</option>
                                <option value="QUOTING">Chờ báo giá (QUOTING)</option>
                                <option value="REPAIRING">Đang sửa chữa (REPAIRING)</option>
                                <option value="WAITING_FOR_PARTS">Chờ linh kiện (WAITING_FOR_PARTS)</option>
                                <option value="FIXED">Đã sửa xong (FIXED)</option>
                                <option value="QC_CHECKING">Đang kiểm tra QC (QC_CHECKING)</option>
                                <option value="DELIVERED">Đã trả khách (DELIVERED)</option>
                                <option value="REJECTED">Từ chối bảo hành (REJECTED)</option>
                            </select>
                        </div>
                        <div className="col-span-1">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Báo Giá Cập Nhật</label>
                            <Input
                                type="number"
                                value={ticket.quotedPrice || ''}
                                onChange={(e) => setTicket({ ...ticket, quotedPrice: Number(e.target.value) })}
                                className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                placeholder="VD: 500000"
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Chẩn Đoán Của KTV</label>
                            <Textarea
                                rows={3}
                                value={ticket.diagnosis || ''}
                                onChange={(e) => setTicket({ ...ticket, diagnosis: e.target.value })}
                                className="w-full px-4 py-2 rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors resize-none"
                                placeholder="Ghi nhận tình trạng bệnh sau khi bung máy..."
                            />
                        </div>

                        {/* Hình Ảnh Đính Kèm */}
                        <div className="col-span-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Hình Ảnh Đính Kèm</label>
                            <div className="flex flex-wrap gap-2 mb-2">
                                {ticket.images?.map((img, index) => (
                                    <div key={img.publicId || index} className="relative w-24 h-24 border rounded overflow-hidden">
                                        <img src={img.url} alt="ticket img" className="w-full h-full object-cover" />
                                        <button 
                                            onClick={() => setTicket({ ...ticket, images: ticket.images?.filter((_, i) => i !== index) })}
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
                                                const res = await warrantyService.uploadImage(file);
                                                setTicket(prev => ({ 
                                                    ...prev, 
                                                    images: [...(prev.images || []), { url: res.url, publicId: res.publicId }] 
                                                }));
                                                toast.dismiss(uploadToast);
                                                toast.success("Tải ảnh lên thành công!");
                                            } catch (error) {
                                                console.error("Upload error", error);
                                                toast.error("Lỗi khi tải ảnh lên");
                                            }
                                        }
                                        // Reset input
                                        e.target.value = '';
                                    }} 
                                />
                            </div>
                        </div>

                        <div className="col-span-1">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Ngày Sửa Xong (Dự kiến/Thực tế)</label>
                            <Input
                                type="datetime-local"
                                value={ticket.resolveDate ? new Date(new Date(ticket.resolveDate).getTime() - new Date(ticket.resolveDate).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setTicket({ ...ticket, resolveDate: val ? new Date(val).toISOString() : undefined });
                                }}
                                className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors style-color-scheme"
                                style={{ colorScheme: 'light dark' }}
                            />
                        </div>
                        <div className="col-span-1">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Ngày Trả Máy</label>
                            <Input
                                type="datetime-local"
                                value={ticket.actualDeliveryDate ? new Date(new Date(ticket.actualDeliveryDate).getTime() - new Date(ticket.actualDeliveryDate).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setTicket({ ...ticket, actualDeliveryDate: val ? new Date(val).toISOString() : undefined });
                                }}
                                className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                style={{ colorScheme: 'light dark' }}
                            />
                        </div>
                        <div className="col-span-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Staff Note Chung</label>
                            <Input
                                type="text"
                                value={ticket.staffNote || ''}
                                onChange={(e) => setTicket({ ...ticket, staffNote: e.target.value })}
                                className="w-full px-4 py-2 h-auto rounded border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white transition-colors"
                                placeholder="Ghi chú thêm..."
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
