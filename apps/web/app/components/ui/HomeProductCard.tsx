"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import ProductQuickView from './ProductQuickView';

export default function HomeProductCard({ p, img, price, origPrice, disc, unit }: any) {
  const [showQuickView, setShowQuickView] = useState(false);

  return (
    <>
      <div className="group block relative cursor-pointer" onClick={() => setShowQuickView(true)}>
        <div className="relative aspect-[3/4] overflow-hidden mb-6 bg-slate-200 dark:bg-slate-800 rounded-sm">
          <div className="block relative w-full h-full">
            <Image 
              src={img} 
              alt={p.name} 
              fill 
              className="object-cover transition-transform duration-700 group-hover:scale-110" 
              sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw"
            />
          </div>
          {/* Sale Badge overlay */}
          {disc && (
            <div className="absolute top-4 right-4 bg-red-600 text-white text-xs font-black px-3 py-1 uppercase tracking-widest shadow-lg pointer-events-none">
              Sale {disc}%
            </div>
          )}
          {/* Category overlay */}
          {p.category?.name && (
            <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-black/80 backdrop-blur-md px-3 py-1 text-[10px] uppercase tracking-widest font-bold text-slate-900 dark:text-white pointer-events-none">
              {p.category.name}
            </div>
          )}
        </div>

        <div className="block">
          <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-brand-green transition-colors line-clamp-1">
            {p.name}
          </h4>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-brand-green">
              {p.price && p.price > 0 ? price : 'Báo giá sỉ'}
            </span>
            {unit && (
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap">/ {unit}</span>
            )}
            {origPrice && <span className="text-xs text-slate-400 line-through whitespace-nowrap">{origPrice}</span>}
          </div>
        </div>
      </div>

      {showQuickView && (
        <ProductQuickView product={p} onClose={() => setShowQuickView(false)} />
      )}
    </>
  );
}
