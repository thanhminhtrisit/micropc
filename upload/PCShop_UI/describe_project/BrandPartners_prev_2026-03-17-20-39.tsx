import React from 'react';

export const BrandPartners: React.FC = () => {
  const brands = ['ASUS', 'DELL', 'HP', 'APPLE', 'MSI', 'ACER', 'LG'];

  return (
    <section className="mt-16 pb-12">
      <h2 className="text-center text-sm font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-8">
        THƯƠNG HIỆU ĐỐI TÁC
      </h2>
      <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-8 opacity-70 hover:opacity-100 transition-opacity duration-500">
        {brands.map((brand) => (
          <div
            key={brand}
            className="px-6 py-3 min-w-[120px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 font-black italic shadow-sm hover:shadow-md hover:text-primary dark:hover:text-primary hover:border-primary/50 dark:hover:border-primary/50 transition-all duration-300 hover:-translate-y-1"
          >
            {brand}
          </div>
        ))}
      </div>
    </section>
  );
};

