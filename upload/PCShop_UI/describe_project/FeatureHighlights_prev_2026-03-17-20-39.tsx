export interface Feature {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const FeatureHighlights: React.FC = () => {
  const features: Feature[] = [
    {
      id: '1',
      icon: 'credit_card',
      title: 'Trả góp 0%',
      subtitle: 'Duyệt nhanh 5 phút',
      color: 'text-primary dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
      borderColor: 'border-blue-200 dark:border-blue-800',
    },
    {
      id: '2',
      icon: 'published_with_changes',
      title: 'Thu cũ đổi mới',
      subtitle: 'Trợ giá đến 2 triệu',
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
      borderColor: 'border-green-200 dark:border-green-800',
    },
    {
      id: '3',
      icon: 'verified',
      title: 'Bảo hành 12th',
      subtitle: 'Chính hãng 100%',
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
      borderColor: 'border-orange-200 dark:border-orange-800',
    },
    {
      id: '4',
      icon: 'local_shipping',
      title: 'Giao nhanh 2h',
      subtitle: 'Miễn phí nội thành',
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
      borderColor: 'border-purple-200 dark:border-purple-800',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      {features.map((feature) => (
        <div key={feature.id} className={`h-24 ${feature.bgColor} rounded-lg p-3 flex items-center gap-3 border ${feature.borderColor} cursor-pointer hover:shadow-md transition-shadow`}>
          <div className="size-8 flex items-center justify-center rounded-md bg-white/60 dark:bg-white/5">
            <span className={`material-symbols-outlined text-2xl ${feature.color}`}>{feature.icon}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold uppercase tracking-tight text-slate-900 dark:text-white">{feature.title}</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {feature.subtitle}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

