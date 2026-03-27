import { useQuery } from '@tanstack/react-query';
import { variantService } from '@/features/catalog/services/VariantService';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldCheck, PackageX } from 'lucide-react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const PcBuildItemRow = ({ item }: { item: any }) => {
  const { data: variantResponse, isLoading } = useQuery({
    queryKey: ['productVariant', item.productVariantId],
    queryFn: async () => {
      const res = await variantService.getProductVariantDetails(item.productVariantId);
      return res.data;
    },
    enabled: !!item.productVariantId,
  });

  const variant = variantResponse;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const product: any = variant?.product;

  if (isLoading) {
    return (
      <div className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse">
        <Skeleton className="w-16 h-16 rounded-xl shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/4" />
        </div>
        <Skeleton className="h-6 w-24" />
      </div>
    );
  }

  const imageUrl = variant?.thumbnailUrl || product?.thumbnailUrl || 'https://placehold.co/100x100?text=No+Image';
  const name = product?.name || variant?.name || 'Tên Sản Phẩm Không Xác Định';
  const warranty = product?.warrantyMonths ? `${product.warrantyMonths} Tháng` : 'N/A';

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow transition-shadow group">
      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden shrink-0 flex items-center justify-center border border-slate-200/50 dark:border-slate-700/50 group-hover:border-blue-200 dark:group-hover:border-blue-800/50 transition-colors">
        {imageUrl !== 'https://placehold.co/100x100?text=No+Image' ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <PackageX className="text-slate-400" />
        )}
      </div>
      
      <div className="flex-1 flex flex-col min-w-0">
        <h4 className="font-semibold text-slate-900 dark:text-white line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" title={name}>
          {name}
        </h4>
        <div className="flex items-center gap-4 mt-1 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
            <span className="material-symbols-outlined text-[14px]">memory</span>
            {item.pcTypeSlotId?.split('-')[1]?.toUpperCase() || 'LINH KIỆN'}
          </div>
          {product?.warrantyMonths && (
            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500">
              <ShieldCheck size={14} />
              Bảo hành {warranty}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end shrink-0 gap-1 mt-2 sm:mt-0">
        <div className="font-bold text-slate-900 dark:text-white text-base">
          {item.unitPriceSnapshot ? item.unitPriceSnapshot.toLocaleString('vi-VN') : 0} ₫
        </div>
        <div className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
          SL: {item.quantity}
        </div>
      </div>
    </div>
  );
};
