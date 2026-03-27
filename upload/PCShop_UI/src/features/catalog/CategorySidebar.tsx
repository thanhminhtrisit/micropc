import React from 'react';
import type { Category } from '@/shared/types';

export const CategorySidebar: React.FC = () => {
  const categories: Category[] = [
    { id: '1', icon: 'laptop_mac', label: 'Laptop & Apple' },
    { id: '2', icon: 'memory', label: 'Build PC - Linh kiện' },
    { id: '3', icon: 'monitor', label: 'Màn hình máy tính' },
    { id: '4', icon: 'keyboard', label: 'Phụ kiện & Gaming Gear' },
    { id: '5', icon: 'print', label: 'Thiết bị văn phòng' },
    { id: '6', icon: 'router', label: 'Thiết bị mạng' },
    { id: '7', icon: 'headphones', label: 'Âm thanh & Giải trí' },
    { id: '8', icon: 'developer_board', label: 'Phần mềm & Bản quyền' },
  ];

  return (
    <aside className="w-full lg:w-72 shrink-0 card-surface overflow-hidden">
      <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-2 font-bold text-primary">
        <span className="material-symbols-outlined">menu</span>
        DANH MỤC SẢN PHẨM
      </div>
      <div className="flex flex-col">
        {categories.map((category) => (
          <a
            key={category.id}
            href="#"
            className="group flex items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 group-hover:bg-primary group-hover:text-white transition-colors">
                <span className="material-symbols-outlined text-lg">{category.icon}</span>
              </div>
              <span className="text-sm font-medium">{category.label}</span>
            </div>
            <span className="material-symbols-outlined text-sm text-slate-300">chevron_right</span>
          </a>
        ))}
      </div>
    </aside>
  );
};
