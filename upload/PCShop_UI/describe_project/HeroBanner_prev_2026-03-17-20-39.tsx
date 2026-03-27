import React, { useState } from 'react';

export const HeroBanner: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  return (
    <div className="w-full h-[420px] bg-slate-200 dark:bg-slate-700 rounded-2xl relative overflow-hidden group shadow-lg">
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
        style={{
          backgroundImage:
            'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCRLSAzs9rPAPPyvCsZKk1F266Ga5XknNF6Uari18oxa07GaMYgkIk8XOPACjqOIl7W_6SyAIxKB9QL7bULY8YdXp4M3anC72UqcdHkD1A2lvT4FDXeWLXa1Mn0YaiJsj1Gs-MK_U5EMPfu-4LGa7ub5cf4pL6ou42qT3b0LUsumj3PmKx_uXGyJiZk2_wGjtCanJy4Ijc1aALh7IqJZb_9lGJTc69K2C8KIxi9qExFCD3ms5lh3KxikFJmB2kzoHqtlFjdv6qXhiQ")',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 to-transparent flex flex-col justify-center p-12 text-white">
          <span className="bg-red-600 text-white text-xs font-bold uppercase tracking-widest px-3 py-1 rounded w-fit mb-4">
            Back to School
          </span>
          <h2 className="text-4xl lg:text-5xl font-bold max-w-lg leading-tight mb-4">
            Sắm Laptop Gaming <br /> Nhận Quà Khủng 5TR
          </h2>
          <p className="text-lg text-slate-200 max-w-md mb-8 leading-relaxed">
            Ưu đãi cực sốc dành cho sinh viên. Giảm trực tiếp 3 triệu và bộ quà tặng Group6
            cao cấp.
          </p>
          <div className="flex gap-4">
            <button className="bg-primary hover:bg-blue-600 px-8 py-3 rounded-full font-bold transition-all shadow-lg shadow-primary/30">
              MUA NGAY
            </button>
            <button className="bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 px-8 py-3 rounded-full font-bold transition-all">
              XEM CHI TIẾT
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <button
            key={i}
            onClick={() => setCurrentSlide(i)}
            className={`w-3 h-3 rounded-full transition-all ${
              i === currentSlide ? 'bg-white' : 'bg-white/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

