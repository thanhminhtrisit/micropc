import { useEffect, useState } from 'react';
import { pcBuildService } from '../pc-builder/services/PcBuildService';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';

export default function AdminPcBuildsPage() {
    const { user, hasRole } = useAuth();
    const [builds, setBuilds] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const isAdmin = hasRole('ADMIN') || hasRole('admin');

    const fetchBuilds = async () => {
        setIsLoading(true);
        try {
            const res = await pcBuildService.getAllBuilds();
            if (res.success) {
                setBuilds(res.data);
            }
        } catch (error) {
            console.error('Failed to fetch builds:', error);
            toast.error('Không thể tải danh sách PC Build');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBuilds();
    }, []);

    const handleClaim = async (buildId: string) => {
        if (!user) return;
        try {
            const res = await pcBuildService.claimBuild(buildId, user.id, user.fullName || user.username || user.email);
            if (res.success) {
                toast.success('Đã nhận việc thành công');
                fetchBuilds();
            }
        } catch (error) {
            toast.error('Lỗi khi nhận việc');
        }
    };

    const handleUpdateStatus = async (buildId: string, status: string) => {
        try {
            const res = await pcBuildService.updateBuildStatus(buildId, status);
            if (res.success) {
                toast.success(`Đã cập nhật trạng thái: ${status}`);
                fetchBuilds();
            }
        } catch (error) {
            toast.error('Lỗi khi cập nhật trạng thái');
        }
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { label: string, color: string }> = {
            'DRAFT': { label: 'Nháp', color: 'bg-slate-100 text-slate-600' },
            'PENDING': { label: 'Chờ nhận', color: 'bg-amber-100 text-amber-600' },
            'CLAIMED': { label: 'Đã nhận', color: 'bg-blue-100 text-blue-600' },
            'BUILDING': { label: 'Đang lắp ráp', color: 'bg-indigo-100 text-indigo-600' },
            'COMPLETED': { label: 'Hoàn thành', color: 'bg-green-100 text-green-600' },
            'CANCELLED': { label: 'Đã hủy', color: 'bg-red-100 text-red-600' },
        };

        const s = statusMap[status] || { label: status, color: 'bg-slate-100 text-slate-600' };
        return (
            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${s.color}`}>
                {s.label}
            </span>
        );
    };

    return (
        <div className="p-6 flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Quản Lý Lắp Ráp PC</h1>
                    <p className="text-sm text-slate-500">Quản lý và điều phối các yêu cầu lắp ráp máy tính</p>
                </div>
                <Button onClick={fetchBuilds} variant="outline" className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">refresh</span>
                    Làm mới
                </Button>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">Mã Build</th>
                                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">Tên Cấu Hình</th>
                                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">Khách Hàng</th>
                                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">Tổng Giá</th>
                                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">Trạng Thái</th>
                                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">Nhân Viên</th>
                                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">Hành Động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">Đang tải dữ liệu...</td>
                                </tr>
                            ) : builds.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">Chưa có yêu cầu lắp ráp nào</td>
                                </tr>
                            ) : (
                                builds.map((build) => (
                                    <tr key={build.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                        <td className="px-4 py-4 text-xs font-mono text-slate-500">#{build.id.substring(0, 8)}</td>
                                        <td className="px-4 py-4">
                                            <p className="text-sm font-bold text-slate-900 dark:text-white capitalize">{build.name}</p>
                                            <p className="text-[10px] text-slate-500 truncate max-w-[150px]">{build.description}</p>
                                        </td>
                                        <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-400">{build.userId || 'Guest'}</td>
                                        <td className="px-4 py-4 text-sm font-bold text-blue-600">
                                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(build.totalEstimated)}
                                        </td>
                                        <td className="px-4 py-4">{getStatusBadge(build.status)}</td>
                                        <td className="px-4 py-4">
                                            {build.staffName ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="size-6 rounded-full bg-blue-500/10 flex items-center justify-center text-[10px] font-bold text-blue-600">
                                                        {build.staffName.substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{build.staffName}</span>
                                                </div>
                                            ) : (
                                                <span className="text-xs italic text-slate-400">Chưa có</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                {build.status === 'PENDING' && !isAdmin && (
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        className="bg-blue-600 hover:bg-blue-700 text-[10px] h-8 px-3"
                                                        onClick={() => handleClaim(build.id)}
                                                    >
                                                        Nhận việc
                                                    </Button>
                                                )}
                                                {build.status === 'PENDING' && isAdmin && (
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        className="bg-orange-500 hover:bg-orange-600 text-[10px] h-8 px-3"
                                                        onClick={() => {
                                                            const sId = prompt('Nhập Staff ID:');
                                                            const sName = prompt('Nhập Staff Name:');
                                                            if (sId && sName && user) {
                                                                pcBuildService.assignStaff(build.id, sId, sName, user.id)
                                                                    .then(() => {
                                                                        toast.success('Đã giao việc thành công');
                                                                        fetchBuilds();
                                                                    });
                                                            }
                                                        }}
                                                    >
                                                        Giao việc
                                                    </Button>
                                                )}
                                                {build.status === 'CLAIMED' && build.staffId === user?.id && (
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        className="bg-indigo-600 hover:bg-indigo-700 text-[10px] h-8 px-3"
                                                        onClick={() => handleUpdateStatus(build.id, 'BUILDING')}
                                                    >
                                                        Bắt đầu lắp
                                                    </Button>
                                                )}
                                                {build.status === 'BUILDING' && build.staffId === user?.id && (
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        className="bg-green-600 hover:bg-green-700 text-[10px] h-8 px-3"
                                                        onClick={() => handleUpdateStatus(build.id, 'COMPLETED')}
                                                    >
                                                        Hoàn thành
                                                    </Button>
                                                )}
                                                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-blue-600 p-0 h-8 w-8">
                                                    <span className="material-symbols-outlined text-lg">visibility</span>
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
