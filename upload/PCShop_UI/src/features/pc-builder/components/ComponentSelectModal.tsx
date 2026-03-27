import { useEffect, useState } from 'react';
import { pcBuildService, type ComponentDetail } from '@/features/pc-builder/services/PcBuildService';

interface Props {
  isOpen: boolean;
  category: string;
  onClose: () => void;
  onSelect: (component: ComponentDetail) => void;
}

export const ComponentSelectModal = ({ isOpen, category, onClose, onSelect }: Props) => {
  const [components, setComponents] = useState<ComponentDetail[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && category) {
      fetchComponents();
    }
  }, [isOpen, category]);

  const fetchComponents = async () => {
    setIsLoading(true);
    try {
      const res = await pcBuildService.getComponents({ category, page: 0, size: 20 });
      if (res.success && res.data) {
        setComponents(res.data.content);
      }
    } catch (error) {
      console.error('Lỗi khi lấy linh kiện:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl shadow-2xl flex flex-col h-[80vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-blue-500">memory</span>
            Chọn {category}
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors">
            <span className="material-symbols-outlined text-3xl">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950/50">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : components.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500">
              <span className="material-symbols-outlined text-6xl mb-4 font-light">inventory_2</span>
              <p>Không tìm thấy linh kiện nào trong danh mục này.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {components.map((c) => (
                <div key={c.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex gap-4 hover:shadow-lg transition-shadow">
                  <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                    {c.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.imageUrl} alt={c.name} className="object-cover w-full h-full" />
                    ) : (
                      <span className="material-symbols-outlined text-4xl text-slate-300">image</span>
                    )}
                  </div>
                  <div className="flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2" title={c.name}>{c.name}</h3>
                      <div className="text-xs text-slate-500 mt-1 space-y-1">
                        {c.specs.socket && <p>Socket: {c.specs.socket}</p>}
                        {c.specs.tdp && <p>TDP: {c.specs.tdp}W</p>}
                      </div>
                    </div>
                    <div className="flex justify-between items-end mt-2">
                      <span className="font-black text-blue-600 dark:text-blue-400">{c.price.toLocaleString()} ₫</span>
                      <button 
                        onClick={() => onSelect(c)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all active:scale-95"
                      >
                        Chọn
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
