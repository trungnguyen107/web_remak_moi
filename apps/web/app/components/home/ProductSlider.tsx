"use client";

import { useRef, useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import AddToCartButton from '../ui/AddToCartButton';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop';

function formatVND(n: number) {
  return new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
}

function calcDiscount(price: number, originalPrice: number | null): number | null {
  if (originalPrice && originalPrice > price) {
    return Math.round((1 - price / originalPrice) * 100);
  }
  return null;
}

export default function ProductSlider({ products }: { products: any[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  // Drag-to-scroll state
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const updateButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateButtons();
    el.addEventListener('scroll', updateButtons, { passive: true });
    return () => el.removeEventListener('scroll', updateButtons);
  }, [updateButtons]);

  const scrollBy = (dir: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    // Scroll by ~1 card width
    const cardWidth = el.querySelector('div[data-card]')?.clientWidth ?? 320;
    el.scrollBy({ left: dir === 'next' ? cardWidth + 24 : -(cardWidth + 24), behavior: 'smooth' });
  };

  // Mouse drag handlers
  const onMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startX.current = e.pageX - (trackRef.current?.offsetLeft ?? 0);
    scrollLeft.current = trackRef.current?.scrollLeft ?? 0;
    if (trackRef.current) trackRef.current.style.cursor = 'grabbing';
  };
  const onMouseUp = () => {
    isDragging.current = false;
    if (trackRef.current) trackRef.current.style.cursor = 'grab';
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.2;
    trackRef.current.scrollLeft = scrollLeft.current - walk;
  };

  return (
    <div className="relative w-full py-4 group/slider">
      {/* Prev button */}
      {canPrev && (
        <button
          onClick={() => scrollBy('prev')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 -translate-x-3 w-10 h-10 bg-white rounded-full shadow-lg border border-slate-100 flex items-center justify-center text-slate-600 hover:text-brand-green hover:border-brand-green transition-all opacity-0 group-hover/slider:opacity-100"
          aria-label="Trước"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      {/* Next button */}
      {canNext && (
        <button
          onClick={() => scrollBy('next')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 translate-x-3 w-10 h-10 bg-white rounded-full shadow-lg border border-slate-100 flex items-center justify-center text-slate-600 hover:text-brand-green hover:border-brand-green transition-all opacity-0 group-hover/slider:opacity-100"
          aria-label="Tiếp"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* Track */}
      <div
        ref={trackRef}
        className="flex gap-4 md:gap-6 overflow-x-auto pb-6 pt-2 px-2 -mx-2 hide-scrollbar select-none"
        style={{ cursor: 'grab', scrollBehavior: 'auto' }}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onMouseMove={onMouseMove}
      >
        {products.map((product: any) => {
          const images: string[] =
            Array.isArray(product.images) && product.images.length > 0
              ? product.images
              : [PLACEHOLDER];

          const discount = calcDiscount(product.price, product.originalPrice);
          const activity = product.reviewCount > 0
            ? `${product.reviewCount} đánh giá`
            : product.viewCount > 0
              ? `${product.viewCount} lượt xem`
              : null;

          return (
            <div
              key={product.id}
              data-card
              className="w-[85vw] sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] shrink-0"
            >
              <article className="group bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col premium-shadow">
                <Link
                  href={`/san-pham/${product.slug}`}
                  className="relative h-[220px] w-full overflow-hidden block bg-white border-b border-slate-50 p-4"
                  draggable={false}
                >
                  {discount && (
                    <div className="absolute top-3 left-3 z-10">
                      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                        -{discount}%
                      </span>
                    </div>
                  )}
                  <div className="relative w-full h-full">
                    <Image
                      src={images[0]}
                      alt={product.name}
                      fill
                      draggable={false}
                      className="object-contain group-hover:scale-110 transition-transform duration-700 ease-in-out pointer-events-none"
                      sizes="(max-width: 768px) 85vw, (max-width: 1200px) 33vw, 25vw"
                    />
                  </div>
                </Link>

                <div className="p-5 flex flex-col flex-grow">
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-green mb-1">
                    {product.category?.name || 'Vật liệu'}
                  </span>
                  <Link href={`/san-pham/${product.slug}`} draggable={false}>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-snug mb-2 group-hover:text-brand-green transition-colors line-clamp-2 min-h-[2.5rem]">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 flex-grow">
                    {product.shortDescription || product.description}
                  </p>

                  <div className="mt-auto pt-3 border-t border-slate-50">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="font-bold text-brand-orange text-lg">
                          {product.price ? formatVND(product.price) : 'Liên hệ'}
                        </div>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <div className="text-xs text-slate-400 line-through">
                            {formatVND(product.originalPrice)}
                          </div>
                        )}
                      </div>
                      {activity && (
                        <span className="text-xs text-slate-400">{activity}</span>
                      )}
                    </div>
                    <AddToCartButton
                      product={{
                        id: product.id,
                        name: product.name,
                        price: product.price || 'Liên hệ',
                        image: images[0],
                      }}
                    />
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* Dot indicators */}
      <div className="flex justify-center gap-1.5 mt-2">
        {products.map((_, i) => (
          <button
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-slate-300 hover:bg-brand-green transition-colors"
            aria-label={`Slide ${i + 1}`}
            onClick={() => {
              const el = trackRef.current;
              if (!el) return;
              const cardWidth = el.querySelector('div[data-card]')?.clientWidth ?? 320;
              el.scrollTo({ left: i * (cardWidth + 24), behavior: 'smooth' });
            }}
          />
        ))}
      </div>
    </div>
  );
}
