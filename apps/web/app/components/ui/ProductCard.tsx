"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useI18n } from '../I18nProvider';
import QuickAddOverlay from './QuickAddOverlay';
import WishlistMiniButton from './WishlistMiniButton';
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

function formatAttributeValue(val: any): string {
  if (val == null) return '';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) return val.map(formatAttributeValue).filter(Boolean).join(', ');
  if (typeof val === 'object') {
    if ('values' in val && Array.isArray((val as any).values)) {
      return (val as any).values.slice(0, 2).map(formatAttributeValue).filter(Boolean).join(', ');
    }
    if ('name' in val) return String((val as any).name);
    return '';
  }
  return '';
}

function getProductTags(attributes: any): Array<{ key: string; value: string }> {
  if (!attributes) return [];
  if (Array.isArray(attributes)) {
    return attributes
      .filter((attr) => attr && typeof attr === 'object')
      .slice(0, 2)
      .map((attr: any, idx: number) => ({
        key: String(attr.name || idx),
        value: formatAttributeValue(attr.values ?? attr.value ?? attr.name),
      }))
      .filter((tag) => tag.value);
  }
  if (typeof attributes === 'object') {
    return Object.entries(attributes)
      .filter(([key]) => key.toLowerCase() !== 'unit' && key.toLowerCase() !== 'images')
      .slice(0, 2)
      .map(([key, val]) => ({ key, value: formatAttributeValue(val) }))
      .filter((tag) => tag.value);
  }
  return [];
}

export default function ProductCard({ product }: { product: any }) {
  const { formatPrice } = useI18n();
  const images = resolveImages(product);
  const discount = calcDiscount(product);
  const [showQuickView, setShowQuickView] = useState(false);

  return (
    <>
      <article className="group overflow-hidden bg-card-bg border border-warm-border dark:border-white/5 hover:border-ink/30 dark:hover:border-white/20 hover:shadow-[0_8px_28px_rgba(0,0,0,0.09)] transition-all duration-300 flex flex-col h-full relative cursor-pointer">

        {/* Wishlist Button */}
        <div className="absolute top-2.5 left-2.5 z-20" onClick={e => e.stopPropagation()}>
          <WishlistMiniButton productId={product.id} />
        </div>

        {/* Sale Badge */}
        {product.flashSale ? (
          <div className="absolute top-2.5 right-2.5 z-10 bg-brand-orange text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 flex items-center gap-0.5">
            ⚡ Flash Sale
          </div>
        ) : discount ? (
          <div className="absolute top-2.5 right-2.5 z-10 bg-ink text-cream text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
            -{discount}%
          </div>
        ) : null}

        {/* Image Container */}
        <div className="relative aspect-square w-full bg-cream dark:bg-ink-2/30 flex items-center justify-center overflow-hidden border-b border-warm-border dark:border-white/5 p-2">
          <Link href={`/san-pham/${product.slug}`} className="block w-full h-full relative">
            <Image
              src={images[0]}
              alt={product.name}
              fill
              quality={90}
              className="object-contain group-hover:scale-[1.04] transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </Link>
          {!!product.price && Number(product.price) > 0 && (
            <div onClick={e => e.stopPropagation()}>
              <QuickAddOverlay product={product} image={images[0]} />
            </div>
          )}
          {/* Quick View Button */}
          <button
            onClick={e => { e.preventDefault(); e.stopPropagation(); setShowQuickView(true); }}
            className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-ink/80 hover:bg-ink text-cream text-[10px] font-medium uppercase tracking-widest px-3 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20"
          >
            Xem nhanh
          </button>
        </div>

        {/* Content */}
        <div className="p-3.5 flex flex-col flex-grow relative z-10">
          <Link href={`/san-pham/${product.slug}`} className="block flex-grow mb-1.5">
            <h3 className="text-sm font-medium text-ink dark:text-cream leading-snug group-hover:text-brand-orange transition-colors line-clamp-2 min-h-[2.5rem]">
              {product.name}
            </h3>
          </Link>

          {/* Characteristics / Tags */}
          <div className="flex flex-wrap gap-1 mb-2">
            {getProductTags(product.attributes).map((tag) => (
              <span key={tag.key} className="text-[9px] bg-cream-2 dark:bg-white/5 text-warm-muted px-1.5 py-0.5 border border-warm-border dark:border-white/5">
                {tag.value}
              </span>
            ))}
          </div>

          {/* Price Box */}
          <Link href={`/san-pham/${product.slug}`} className="block mt-auto">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="font-serif text-lg font-normal text-brand-orange">
                {product.price && Number(product.price) > 0 ? formatPrice(product.price) : 'Báo giá sỉ'}
              </span>
              {!!(product.unit || product.attributes?.unit) && (
                <span className="text-[10px] text-warm-muted font-medium whitespace-nowrap">
                  / {product.unit || product.attributes?.unit}
                </span>
              )}
              {!!product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                <span className="text-[10px] text-warm-muted/60 line-through whitespace-nowrap">{formatPrice(product.originalPrice)}</span>
              )}
            </div>
          </Link>

          {/* CTA Actions */}
          {!product.price || Number(product.price) === 0 ? (
            <div className="mt-3 pt-2.5 border-t border-warm-border dark:border-white/5" onClick={e => e.stopPropagation()}>
              <Link href="https://zalo.me/746953828635673162" target="_blank" rel="noopener noreferrer" className="w-full bg-ink hover:bg-ink-2 !text-cream hover:!text-white font-bold py-2 px-4 text-xs uppercase tracking-widest flex justify-center items-center gap-2 transition-all">
                Nhận Báo giá sỉ
              </Link>
            </div>
          ) : null}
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
