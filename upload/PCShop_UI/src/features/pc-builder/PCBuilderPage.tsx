import { useState } from 'react';
import { PCBuilderAIPanel } from './components/PCBuilderAIPanel';
import { PCBuilderManualPanel } from './components/PCBuilderManualPanel';

export default function PCBuilderPage() {
  const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 font-sans p-4 md:p-8">
      <div className="max-w-[1200px] mx-auto w-full">
        
        {/* Header Section */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-4 shadow-sm">
            Hệ Thống Lắp Ráp PC
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Tự do tùy biến PC cấu hình khủng với 2 luồng cá nhân hóa tuyệt vời.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex gap-2">
            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                activeTab === 'ai'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined">auto_awesome</span>
              AI Đề Xuất
            </button>
            <button
              onClick={() => setActiveTab('manual')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                activeTab === 'manual'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined">construction</span>
              Tự Chọn Linh Kiện
            </button>
          </div>
        </div>

        {/* Content Section */}
        <div className="w-full">
          {activeTab === 'ai' ? <PCBuilderAIPanel /> : <PCBuilderManualPanel />}
        </div>
        
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
