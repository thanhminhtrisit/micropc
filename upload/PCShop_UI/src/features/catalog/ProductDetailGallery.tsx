import React from 'react'

interface GalleryProps {
  images: string[]
}

export const ProductDetailGallery: React.FC<GalleryProps> = ({ images }) => {
  return (
    <div className="flex flex-col gap-6">
      <div className="aspect-[4/3] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 p-8 flex items-center justify-center relative shadow-sm group">
        <img alt="Main product" className="max-w-full max-h-full object-contain transition-transform duration-500 group-hover:scale-105" src={images[0]} />
        
        {/* Top Badges/Watermark if any could go here */}
        <div className="absolute top-4 left-4">
          <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuA7CSywZLZaOpu3jXDeyhe6COFcO_Va2Bhkdm-uuhTgfkNG8uMnFCW0QMXArE1tnwqmSC02Z6CQFG7eGVLSAMWiQHdlz5egtaAgnUMy1y1GsdH-38MQ4ld2879vjtUMMp9odbwJI7_88U4rHwEfu46q4IYAhiuRjhXk-Ilow1owpHYjt_9Xp2PkqXi58BhVUCC7RoBIqlJwiGvS5m4Vr_vAUHUIiLKK8kNfZt7E206BdsG73djv_EHezoTfN5Sxkt8iauYgRR2ie9I" alt="MSI Artisan" className="w-12 h-12 opacity-80" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Thumbnails */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {images.slice(0, 5).map((src, idx) => (
            <button key={idx} className={`w-16 h-16 md:w-20 md:h-20 flex-shrink-0 rounded-xl overflow-hidden bg-white border-2 transition-all p-1 ${idx === 0 ? 'border-primary' : 'border-transparent hover:border-slate-200 dark:hover:border-slate-700'}`}>
              <img alt={`thumb-${idx}`} className="w-full h-full object-contain" src={src} />
            </button>
          ))}
          {images.length > 5 && (
            <button className="w-16 h-16 md:w-20 md:h-20 flex-shrink-0 rounded-xl bg-slate-100 dark:bg-slate-800 border-2 border-transparent flex items-center justify-center group">
              <span className="text-slate-500 font-bold text-sm">+{images.length - 5}</span>
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-6">
          <button className="flex flex-col items-center gap-1 text-primary text-xs font-bold hover:opacity-80 transition-opacity">
            <span className="material-symbols-outlined text-lg">info</span>
            Xem thông tin chi tiết
          </button>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Chia sẻ:</span>
            <div className="flex gap-2">
              <button className="text-blue-500 hover:scale-110 transition-transform"><span className="material-symbols-outlined text-xl">facebook</span></button>
              <button className="text-cyan-400 hover:scale-110 transition-transform"><span className="material-symbols-outlined text-xl">chat</span></button>
              <button className="text-green-500 hover:scale-110 transition-transform"><span className="material-symbols-outlined text-xl">link</span></button>
            </div>
            <div className="w-px h-6 bg-slate-200 dark:bg-slate-800 mx-1"></div>
            <button className="flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-red-500 transition-colors">
              <span className="text-xs font-bold">Yêu thích</span>
              <span className="material-symbols-outlined text-xl">favorite</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
