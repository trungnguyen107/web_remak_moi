import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ShieldCheck, Truck, Clock, Star, Package, ChevronRight } from 'lucide-react';
import { getProducts, type Product } from '../lib/api/products';

import HeroAccordion from './components/home/HeroAccordion';
import QuickAddOverlay from './components/ui/QuickAddOverlay';
import { getTranslation } from './i18n/server';

export const revalidate = 60;

// ─── helpers ────────────────────────────────────────────────────────────────

const PLACEHOLDER = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600';

function resolveImage(p: Product): string {
  return p.images?.[0] ?? PLACEHOLDER;
}

function fmtVND(n: number | null): string | null {
  if (!n) return null;
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n);
}

// ─── static data ────────────────────────────────────────────────────────────

const CATEGORIES = [
  { slug: 'cach-am',    name: 'Vật Liệu Cách Âm',    img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1200' },
  { slug: 'tieu-am',   name: 'Giải Pháp Tiêu Âm',    img: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1200' },
  { slug: 'cach-nhiet',name: 'Vật Liệu Cách Nhiệt',  img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200' },
  { slug: 'chong-chay', name: 'Vật Liệu Chống Cháy', img: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?q=80&w=1200' },
];

// ─── page ───────────────────────────────────────────────────────────────────

export default async function Home() {
  const t = await getTranslation();
  let products: Product[] = [];
  try {
    const r = await getProducts({ featured: true, limit: 8 });
    products = r?.data ?? [];
  } catch { /* silent */ }

  return (
    <main className="bg-white dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 selection:bg-brand-green selection:text-white">

      {/* ════════════════════════════════════════════════
          1. HERO - FULLSCREEN ACCORDION
      ════════════════════════════════════════════════ */}
      <HeroAccordion texts={{ 
        buy_now: t('buy_now') || 'Khám Phá Ngay',
        panel1_title: t('panel1_title'),
        panel1_sub: t('panel1_sub'),
        panel1_desc: t('panel1_desc'),
        panel2_title: t('panel2_title'),
        panel2_sub: t('panel2_sub'),
        panel2_desc: t('panel2_desc'),
        panel3_title: t('panel3_title'),
        panel3_sub: t('panel3_sub'),
        panel3_desc: t('panel3_desc'),
      }} />

      {/* ════════════════════════════════════════════════
          2. FEATURED PRODUCTS (Thietkenhadep Minimal Style)
      ════════════════════════════════════════════════ */}
      <section className="py-24 bg-zinc-50 dark:bg-[#111]">
        <div className="container mx-auto px-6 max-w-[1400px]">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="max-w-2xl">
              <h2 className="text-sm font-bold tracking-[0.2em] text-brand-green uppercase mb-3">{t('feat_collection')}</h2>
              <h3 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">{t('feat_heading')}</h3>
            </div>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.map((p: Product) => {
                const img = resolveImage(p);
                const price = fmtVND(p.price);
                const origPrice = p.originalPrice && p.originalPrice > p.price ? fmtVND(p.originalPrice) : null;
                const disc = p.discountPercent ?? (origPrice ? Math.round((1 - p.price / (p.originalPrice ?? 1)) * 100) : null);
                
                return (
                  <div key={p.id} className="group block relative">
                    <div className="relative aspect-[3/4] overflow-hidden mb-6 bg-slate-200 dark:bg-slate-800 rounded-sm">
                      <Link href={`/san-pham/${p.slug}`} className="block relative w-full h-full">
                        <Image 
                          src={img} 
                          alt={p.name} 
                          fill 
                          className="object-cover transition-transform duration-700 group-hover:scale-110" 
                          sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw"
                        />
                      </Link>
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
                      <QuickAddOverlay product={p} image={img} />
                    </div>

                    <Link href={`/san-pham/${p.slug}`} className="block">
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-brand-green transition-colors line-clamp-1">
                        {p.name}
                      </h4>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{price}</span>
                        {(p.unit || p.attributes?.unit) && (
                          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">/ {p.unit || p.attributes?.unit}</span>
                        )}
                        {origPrice && <span className="text-xs text-slate-400 line-through whitespace-nowrap">{origPrice}</span>}
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-slate-500 uppercase tracking-widest text-sm">{t('updating')}</p>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link 
              href="/san-pham"
              className="inline-flex items-center justify-center px-8 py-3 text-sm font-bold uppercase tracking-widest text-brand-green border-2 border-brand-green hover:bg-brand-green hover:text-white transition-colors duration-300 rounded-sm"
            >
              Xem tất cả sản phẩm
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          3. BENTO GRID CATEGORIES (Architecture layout)
      ════════════════════════════════════════════════ */}
      <section className="py-24 bg-white dark:bg-[#0a0a0a]">
        <div className="container mx-auto px-6 max-w-[1400px]">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-sm font-bold tracking-[0.2em] text-brand-green uppercase mb-3">{t('app_diverse')}</h2>
            <h3 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">{t('app_heading')}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 lg:h-[600px]">
            {/* Large Feature Category */}
            <Link href="/san-pham?category=cach-am" className="group relative lg:col-span-8 overflow-hidden rounded-sm">
              <Image src={CATEGORIES[0].img} alt="Cách Âm" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
              <div className="absolute bottom-8 left-8">
                <span className="inline-block px-3 py-1 bg-white text-black text-xs font-bold uppercase tracking-widest mb-3">{t('main_cat')}</span>
                <h4 className="text-3xl md:text-4xl font-black text-white">{CATEGORIES[0].name}</h4>
              </div>
            </Link>

            {/* Side Column */}
            <div className="lg:col-span-4 flex flex-col gap-6 h-full">
              {CATEGORIES.slice(1, 3).map((cat) => (
                <Link key={cat.slug} href={`/san-pham?category=${cat.slug}`} className="group relative flex-1 overflow-hidden rounded-sm min-h-[250px]">
                  <Image src={cat.img} alt={cat.name} fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
                  <div className="absolute bottom-6 left-6">
                    <h4 className="text-xl md:text-2xl font-black text-white">{cat.name}</h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          4. BRAND PHILOSOPHY
      ════════════════════════════════════════════════ */}
      <section className="py-32 bg-slate-50 dark:bg-black text-slate-900 dark:text-white transition-colors duration-500">
        <div className="container mx-auto px-6 max-w-5xl text-center">
          <ShieldCheck className="w-16 h-16 mx-auto text-brand-green mb-8 opacity-80" />
          <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-8 leading-tight">
            {t('philosophy_quote') || '"Không Gian Sống Hoàn Hảo Bắt Đầu Từ Nền Tảng Vật Liệu Vững Chắc."'}
          </h2>
          <p className="text-lg text-slate-600 dark:text-white/60 font-light max-w-2xl mx-auto mb-12">
            {t('philosophy_desc') || 'Remak® Vietnam tự hào là nhà tiên phong trong việc cung cấp các vật liệu tiêu âm, cách âm, cách nhiệt chuẩn quốc tế. Giao hàng toàn quốc.'}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-slate-200 dark:border-white/10 pt-12">
            <div>
              <p className="text-4xl font-black text-brand-green mb-2">15+</p>
              <p className="text-sm uppercase tracking-widest text-slate-500 dark:text-white/50">{t('phil_exp') || 'Năm Kinh Nghiệm'}</p>
            </div>
            <div>
              <p className="text-4xl font-black text-brand-green mb-2">10k+</p>
              <p className="text-sm uppercase tracking-widest text-slate-500 dark:text-white/50">{t('phil_projects') || 'Dự Án Thành Công'}</p>
            </div>
            <div>
              <p className="text-4xl font-black text-brand-green mb-2">ISO</p>
              <p className="text-sm uppercase tracking-widest text-slate-500 dark:text-white/50">9001:2015</p>
            </div>
            <div>
              <p className="text-4xl font-black text-brand-green mb-2">63</p>
              <p className="text-sm uppercase tracking-widest text-slate-500 dark:text-white/50">{t('phil_provinces') || 'Tỉnh Thành'}</p>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
