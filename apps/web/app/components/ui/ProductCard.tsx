"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useI18n } from '../I18nProvider';
import AddToCartButton from './AddToCartButton';
import ProductQuickView from './ProductQuickView';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop';

function resolveImages(product: any): string[] {
  const raw = product.images;
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((img: any) =>
      typeof img === 'string' ? img : img?.image_url ?? img?.url ?? ''
    ).filter(Boolean);
  }
  if (typeof raw === 'string') {
    try { return resolveImages({ images: JSON.parse(raw) }); } catch { /* */ }
  }
  if (product.imageUrl) return [product.imageUrl];
  return [PLACEHOLDER];
}

function calcDiscount(product: any): number | null {
  if (product.discountPercent) return Math.round(Number(product.discountPercent));
  if (product.originalPrice && product.price && product.originalPrice > product.price)
    return Math.round((1 - product.price / product.originalPrice) * 100);
  return null;
}

export default function ProductCard({ product }: { product: any }) {
  const { formatPrice } = useI18n();
  const images = resolveImages(product);
  const discount = calcDiscount(product);
  const [showQuickView, setShowQuickView] = useState(false);

  return (
    <>
      <article className="group rounded-xl overflow-hidden bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:border-emerald-500/50 hover:shadow-lg transition-all duration-300 flex flex-col h-full relative cursor-pointer" onClick={() => setShowQuickView(true)}>
        
        {/* Sale Badge */}
        {discount && (
          <div className="absolute top-2 right-2 z-10 bg-red-500 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm shadow-sm">
            -{discount}%
          </div>
        )}

        {/* Image Container */}
        <div className="relative aspect-square w-full bg-white flex items-center justify-center overflow-hidden border-b border-slate-100 dark:border-slate-700 p-2">
          <div className="block w-full h-full relative">
            <Image
              src={images[0]}
              alt={product.name}
              fill
              quality={90}
              className="object-contain group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-3 flex flex-col flex-grow relative z-10">
          <div className="flex-grow">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight mb-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 min-h-[2.5rem]">
              {product.name}
            </h3>
          </div>
          
          {/* Characteristics / Tags */}
          <div className="flex flex-wrap gap-1 mb-2">
            {product.attributes && Object.entries(product.attributes).slice(0, 2).map(([key, val]: any) => (
               <span key={key} className="text-[9px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-1 py-0.5 rounded">
                 {val}
               </span>
            ))}
          </div>
          
          {/* Price Box */}
          <div className="mt-auto flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-orange-600 dark:text-orange-500 text-base">
              {product.price ? formatPrice(product.price) : 'Báo giá sỉ'}
            </span>
            {(product.unit || product.attributes?.unit) && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                / {product.unit || product.attributes?.unit}
              </span>
            )}
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[10px] text-slate-400 dark:text-slate-500 line-through whitespace-nowrap">{formatPrice(product.originalPrice)}</span>
            )}
          </div>

          {/* CTA Actions */}
          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700" onClick={e => e.stopPropagation()}>
            {product.price ? (
              <AddToCartButton product={{ id: product.id, name: product.name, price: product.price, image: images[0] }} />
            ) : (
              <Link href="https://zalo.me/0902601886" target="_blank" rel="noopener noreferrer" className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-4 rounded-lg flex justify-center items-center gap-2 transition-all group-hover:shadow-md">
                Nhận Báo giá sỉ
              </Link>
            )}
          </div>
        </div>
      </article>

      {showQuickView && (
        <ProductQuickView 
          product={{ ...product, images }} 
          onClose={() => setShowQuickView(false)} 
        />
      )}
    </>
  );
}
