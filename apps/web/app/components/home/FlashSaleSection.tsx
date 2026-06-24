"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Zap } from 'lucide-react';
import { useI18n } from '../I18nProvider';
import { useCartStore } from '../../store/cartStore';

interface FlashSaleInfo {
  id: number;
  name: string;
  endTime: string;
  startTime: string;
  quantityLimit: number | null;
  quantitySold: number;
}

interface ProductWithFlashSale {
  id: number;
  sku: string;
  name: string;
  slug: string;
  price: number;
  originalPrice: number | null;
  images: string[];
  unit?: string | null;
  stockQuantity: number;
  flashSale: FlashSaleInfo;
}

export default function FlashSaleSection({ products }: { products: ProductWithFlashSale[] }) {
  const { formatPrice } = useI18n();
  const { addItem } = useCartStore();
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(null);
  
  const activeSale = products[0]?.flashSale;

  useEffect(() => {
    if (!activeSale) return;

    const timer = setInterval(() => {
      const difference = +new Date(activeSale.endTime) - +new Date();
      if (difference <= 0) {
        clearInterval(timer);
        setTimeLeft(null);
        // Refresh page to load updated pricing if needed
        window.location.reload();
      } else {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft({ hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeSale]);

  if (products.length === 0 || !activeSale) return null;

  return (
    <section className="py-16 bg-slate-900 text-white relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(220,38,38,0.15),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(16,185,129,0.1),transparent_50%)]" />

      <div className="container mx-auto px-6 max-w-[1400px] relative z-10">
        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 pb-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center animate-pulse shrink-0">
              <Zap className="w-6 h-6 text-yellow-300 fill-yellow-300" />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight uppercase bg-gradient-to-r from-red-500 via-orange-400 to-yellow-300 bg-clip-text text-transparent">
                Remak® Flash Sale
              </h2>
              <p className="text-slate-400 text-sm mt-1">Cơ hội mua vật tư giá tốt có hạn</p>
            </div>
          </div>

          {/* Countdown timer */}
          {timeLeft && (
            <div className="flex items-center gap-3">
              <span className="text-slate-400 text-sm flex items-center gap-1.5"><Clock className="w-4 h-4" /> KẾT THÚC SAU:</span>
              <div className="flex gap-2">
                {[
                  { value: timeLeft.hours, label: 'Giờ' },
                  { value: timeLeft.minutes, label: 'Phút' },
                  { value: timeLeft.seconds, label: 'Giây' }
                ].map((unit, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="bg-red-600 text-white font-mono font-black text-xl px-3 py-2 rounded-lg border border-red-500 shadow-md min-w-[3.5rem] text-center">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest mt-1 font-bold">{unit.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Product list */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((p) => {
            const img = p.images?.[0] ?? 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600';
            const origPrice = p.originalPrice;
            const price = p.price;
            const discountPercent = origPrice ? Math.round((1 - price / origPrice) * 100) : null;
            
            const limit = p.flashSale.quantityLimit || 100;
            const sold = p.flashSale.quantitySold;
            const progress = Math.min(100, Math.round((sold / limit) * 100));

            const handleBuyNow = (e: React.MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              addItem({
                id: String(p.id),
                name: p.name,
                price: p.price,
                image: img,
                quantity: 1,
                sku: p.sku,
                unit: p.unit || (p as any).attributes?.unit,
                attributes: (p as any).attributes,
                description: (p as any).description || (p as any).shortDescription
              });
            };

            return (
              <Link 
                href={`/san-pham/${p.slug}`} 
                key={p.id}
                className="group bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-red-500/50 rounded-2xl p-4 transition-all duration-300 flex flex-col justify-between h-full relative"
              >
                {/* Discount Tag */}
                {discountPercent && (
                  <div className="absolute top-6 right-6 z-20 bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs font-black px-2.5 py-1 rounded-lg shadow-lg flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
                    -{discountPercent}%
                  </div>
                )}

                <div>
                  {/* Product Image */}
                  <div className="relative aspect-square w-full bg-white rounded-xl overflow-hidden p-4 mb-4 border border-slate-700/30">
                    <Image 
                      src={img} 
                      alt={p.name} 
                      fill 
                      className="object-contain group-hover:scale-105 transition-transform duration-500" 
                      sizes="(max-width:768px) 100vw, 25vw"
                    />
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-100 group-hover:text-red-400 transition-colors text-base line-clamp-2 leading-snug mb-3">
                    {p.name}
                  </h3>
                </div>

                <div>
                  {/* Progress bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                      <span>Đã bán: <strong>{sold}</strong></span>
                      <span>Giới hạn: <strong>{limit}</strong></span>
                    </div>
                    <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full transition-all duration-1000"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Pricing Box */}
                  <div className="flex items-baseline gap-2 flex-wrap mb-4">
                    <span className="text-xl font-black text-red-500">
                      {formatPrice(price)}
                    </span>
                    {p.unit && (
                      <span className="text-xs text-slate-400">/ {p.unit}</span>
                    )}
                    {origPrice && (
                      <span className="text-xs text-slate-500 line-through">
                        {formatPrice(origPrice)}
                      </span>
                    )}
                  </div>

                  {/* CTA */}
                  <button 
                    onClick={handleBuyNow}
                    className="w-full py-3 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white font-bold tracking-widest text-xs uppercase rounded-xl transition-all shadow-md group-hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4" /> Mua Ngay
                  </button>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
