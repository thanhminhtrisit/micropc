import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { warrantyService } from '@/features/warranty/services/WarrantyService';
import { toast } from 'react-toastify';

export default function WarrantyLookupPage() {
    const [activeTab, setActiveTab] = useState<'warranty' | 'repair'>('warranty');
    const [searchValue, setSearchValue] = useState('');
    const [lookupResult, setLookupResult] = useState<any>(null);

    const registrationMutation = useMutation({
        mutationFn: (serial: string) => warrantyService.findRegistrationsBySerial(serial),
        onSuccess: (res) => {
            if (res && res.data && res.data.length > 0) {
                setLookupResult({ type: 'warranty', data: res.data[0] });
            } else {
                setLookupResult({ type: 'error', message: 'Không tìm thấy thông tin bảo hành cho Serial Number này.' });
            }
        },
        onError: () => toast.error('Có lỗi xảy ra khi tra cứu.')
    });

    const ticketMutation = useMutation({
        mutationFn: (phone: string) => warrantyService.getTicketsByPhone(phone),
        onSuccess: (res) => {
            if (res && res.data && res.data.length > 0) {
                setLookupResult({ type: 'repair', data: res.data });
            } else {
                setLookupResult({ type: 'error', message: 'Không tìm thấy phiếu sửa chữa cho số điện thoại này.' });
            }
        },
        onError: () => toast.error('Có lỗi xảy ra khi tra cứu.')
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchValue.trim()) return;

        setLookupResult(null);
        if (activeTab === 'warranty') {
            registrationMutation.mutate(searchValue.trim());
        } else {
            ticketMutation.mutate(searchValue.trim());
        }
    };

    const getStatusBadge = (status: string) => {
        const styles: Record<string, string> = {
            'RECEIVED': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
            'CHECKING': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            'REPAIRING': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
            'FIXED': 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
            'DELIVERED': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
            'REJECTED': 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400',
            'ACTIVE': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
            'EXPIRED': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        };

        const labels: Record<string, string> = {
            'RECEIVED': 'Đã tiếp nhận',
            'CHECKING': 'Đang kiểm tra',
            'REPAIRING': 'Đang sửa chữa',
            'FIXED': 'Đã sửa xong',
            'DELIVERED': 'Đã trả khách',
            'REJECTED': 'Từ chối bảo hành',
            'ACTIVE': 'Còn hiệu lực',
            'EXPIRED': 'Hết hạn',
        };

        return (
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${styles[status] || styles['RECEIVED']}`}>
                {labels[status] || status}
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">
                        Trung Tâm Tra Cứu Bảo Hành
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                        Kiểm tra nhanh tình trạng bảo hành của sản phẩm hoặc theo dõi tiến độ sửa chữa thiết bị của bạn.
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800 transition-all">
                    {/* Tabs */}
                    <div className="flex border-b border-slate-100 dark:border-slate-800">
                        <button
                            onClick={() => { setActiveTab('warranty'); setLookupResult(null); setSearchValue(''); }}
                            className={`flex-1 py-4 text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'warranty'
                                ? 'bg-primary border-b-2 border-primary text-white'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                        >
                            <span className="material-symbols-outlined text-xl">verified</span>
                            TÌNH TRẠNG BẢO HÀNH
                        </button>
                        <button
                            onClick={() => { setActiveTab('repair'); setLookupResult(null); setSearchValue(''); }}
                            className={`flex-1 py-4 text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'repair'
                                ? 'bg-primary border-b-2 border-primary text-white'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                        >
                            <span className="material-symbols-outlined text-xl">build</span>
                            TIẾN ĐỘ SỬA CHỮA
                        </button>
                    </div>

                    <div className="p-8">
                        <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-10">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">
                                    {activeTab === 'warranty' ? 'Nhập Serial Number (SN)' : 'Nhập Số Điện Thoại'}
                                </label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                            {activeTab === 'warranty' ? 'barcode_scanner' : 'phone'}
                                        </span>
                                        <input
                                            type="text"
                                            value={searchValue}
                                            onChange={(e) => setSearchValue(e.target.value)}
                                            placeholder={activeTab === 'warranty' ? "VD: LAPTOP-2024-001" : "VD: 0987654321"}
                                            className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg font-medium"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={registrationMutation.isPending || ticketMutation.isPending}
                                        className="px-8 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {(registrationMutation.isPending || ticketMutation.isPending) ? (
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <span className="material-symbols-outlined">search</span>
                                                TRA CỨU
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </form>

                        {/* Result Section */}
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {!lookupResult && !registrationMutation.isPending && !ticketMutation.isPending && (
                                <div className="text-center py-12 opacity-50">
                                    <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-700 mb-4">
                                        manage_search
                                    </span>
                                    <p className="text-slate-500">Kết quả tra cứu sẽ hiển thị tại đây</p>
                                </div>
                            )}

                            {lookupResult?.type === 'error' && (
                                <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 p-6 rounded-2xl flex flex-col items-center gap-3 text-center">
                                    <span className="material-symbols-outlined text-red-500 text-4xl">error_outline</span>
                                    <p className="text-red-700 dark:text-red-400 font-medium">{lookupResult.message}</p>
                                </div>
                            )}

                            {lookupResult?.type === 'warranty' && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
                                        <div>
                                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                {lookupResult.data.serialNumber}
                                                {getStatusBadge(lookupResult.data.status)}
                                            </h3>
                                            <p className="text-slate-500 text-sm mt-1">Thông tin đăng ký bảo hành hệ thống</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
                                        <div className="space-y-4">
                                            <InfoRow label="Chính sách" value={lookupResult.data.warrantyPolicyName || 'Mặc định (12 tháng)'} />
                                            <InfoRow label="Số điện thoại" value={lookupResult.data.customerPhone} />
                                        </div>
                                        <div className="space-y-4">
                                            <InfoRow label="Ngày kích hoạt" value={new Date(lookupResult.data.activationDate).toLocaleDateString('vi-VN')} />
                                            <InfoRow label="Ngày hết hạn" value={new Date(lookupResult.data.expirationDate).toLocaleDateString('vi-VN')} />
                                            <div className="pt-2">
                                                <div className="text-xs font-bold text-slate-400 uppercase mb-1">Thời hạn còn lại</div>
                                                <div className="text-lg font-bold text-primary">
                                                    {(() => {
                                                        const diffTime = new Date(lookupResult.data.expirationDate).getTime() - new Date().getTime();
                                                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                                                        return diffDays > 0 ? `${diffDays} ngày` : 'Đã hết hạn';
                                                    })()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {lookupResult?.type === 'repair' && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                                            Danh sách phiếu bảo hành ({lookupResult.data.length})
                                        </h3>
                                    </div>
                                    <div className="space-y-4">
                                        {lookupResult.data.map((ticket: any) => (
                                            <div key={ticket.id} className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
                                                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center flex-wrap gap-2">
                                                    <div>
                                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Mã Phiếu: </span>
                                                        <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{ticket.id}</span>
                                                    </div>
                                                    {getStatusBadge(ticket.status)}
                                                </div>
                                                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <div>
                                                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Ngày tiếp nhận</p>
                                                        <p className="font-medium text-slate-900 dark:text-white">{new Date(ticket.requestDate).toLocaleDateString('vi-VN')}</p>
                                                    </div>
                                                    <div className="md:col-span-2">
                                                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Tình trạng (Khách báo)</p>
                                                        <p className="text-sm text-slate-700 dark:text-slate-300 italic">"{ticket.issueDescription}"</p>
                                                    </div>
                                                    {ticket.diagnosis && (
                                                        <div className="md:col-span-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                                                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Kết luận kỹ thuật</p>
                                                            <p className="text-sm text-slate-700 dark:text-slate-300">{ticket.diagnosis}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <div className="inline-flex items-center gap-4 bg-white dark:bg-slate-900 px-8 py-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                        <span className="material-symbols-outlined text-3xl text-primary">support_agent</span>
                        <div className="text-left">
                            <p className="text-xs font-bold text-slate-400 uppercase leading-none mb-1">Hỗ trợ kỹ thuật</p>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">1900 1234 (Phím 2)</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfoRow({ label, value }: { label: string, value: string }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-slate-400 uppercase">{label}</span>
            <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
        </div>
    );
}
