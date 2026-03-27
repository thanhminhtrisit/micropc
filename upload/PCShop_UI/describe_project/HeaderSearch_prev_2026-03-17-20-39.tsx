import React, { useState } from 'react';

export const HeaderSearch: React.FC = () => {
  const [query, setQuery] = useState('');

  return (
    <div className="flex-1 max-w-2xl">
      <div className="relative flex items-center w-full">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm kiếm laptop, màn hình, phụ kiện..."
          className="w-full h-11 pl-4 pr-12 rounded-lg border border-slate-200 dark:border-slate-700/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-slate-50 dark:bg-slate-900/50 transition-all"
        />
        <button className="absolute right-2 p-1.5 bg-primary text-white rounded-md hover:bg-primary-strong transition-colors flex items-center justify-center">
          <span className="material-symbols-outlined">search</span>
        </button>
      </div>
    </div>
  );
};

