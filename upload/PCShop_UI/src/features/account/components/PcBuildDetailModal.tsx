import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useQuery } from '@tanstack/react-query';
import { pcBuildService } from '@/features/pc-builder/services/PcBuildService';
import { renderReasoning } from '@/shared/utils/renderReasoning';
import { PcBuildItemRow } from './PcBuildItemRow';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface PcBuildDetailModalProps {
  buildId: string | null;
  onClose: () => void;
}

export const PcBuildDetailModal: React.FC<PcBuildDetailModalProps> = ({ buildId, onClose }) => {
  const { data: build, isLoading } = useQuery({
    queryKey: ['pcBuildDetail', buildId],
    queryFn: async (): Promise<any> => {
      if (!buildId) return null;
      const res = await pcBuildService.getBuildById(buildId);
      return res.data;
    },
    enabled: !!buildId,
  });

  return (
    <Dialog open={!!buildId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-6xl min-w-6xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800">
        <DialogHeader className="p-6 pb-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10 w-full mb-0 mt-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl md:text-2xl font-bold flex items-center gap-3">
              <span className="material-symbols-outlined text-blue-600 bg-blue-100 p-2 rounded-xl">computer</span>
              {build?.name || 'Chi tiết cấu hình PC'}
            </DialogTitle>
            {build?.status && (
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {build.status}
              </span>
            )}
          </div>
          <DialogDescription className="mt-2 text-slate-500">
            Mã đơn: <span className="font-mono text-slate-700 dark:text-slate-300">{buildId}</span>
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-500">Đang tải chi tiết cấu hình...</p>
            </div>
          ) : build ? (
            <div className="flex flex-col gap-8 pb-6">
              {/* Tổng quan */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Tổng Ước Tính</span>
                  <span className="text-lg font-bold text-blue-600">{(build.totalEstimated || 0).toLocaleString()} ₫</span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Kỹ thuật viên</span>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{build.staffName || 'Chưa phân công'}</span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Ngày tạo</span>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {build.createdAt ? format(new Date(build.createdAt), 'dd MMM, yyyy', { locale: vi }) : 'N/A'}
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Thời gian nhận</span>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {build.claimedAt ? format(new Date(build.claimedAt), 'dd/MM/yyyy HH:mm') : 'N/A'}
                  </span>
                </div>
              </div>

              {/* AI Phân tích */}
              {build.description && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 mb-2 p-2 bg-blue-100/50 dark:bg-slate-800 rounded-xl w-fit">
                    <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-[20px]">psychology</span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base pr-2">Ghi chú & Phân tích</h3>
                  </div>
                  {renderReasoning(build.description)}
                </div>
              )}

              {/* Components List */}
              <div className="flex flex-col gap-4">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">Danh sách linh kiện</h3>
                <div className="flex flex-col gap-3">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(build.items || []).map((item: any, idx: number) => (
                    <PcBuildItemRow key={idx} item={item} />
                  ))}
                  {(!build.items || build.items.length === 0) && (
                    <div className="text-center py-8 text-slate-500 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                      Không có linh kiện nào trong cấu hình này.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              Không tìm thấy thông tin chi tiết.
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
