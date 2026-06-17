import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ShieldCheck, Truck, Clock, Star, Package, ChevronRight } from 'lucide-react';
import { getProducts, type Product } from '../lib/api/products';

import HeroAccordion from './components/home/HeroAccordion';
import HomeProductCard from './components/ui/HomeProductCard';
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

import { Render } from "@measured/puck";
import { config } from "./components/puck/config";
import "@measured/puck/puck.css";
import LiveEditor from "./components/puck/LiveEditor";
import { cookies } from "next/headers";

export default async function Home({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const t = await getTranslation();
  let products: Product[] = [];
  let settings: Record<string, string> = {};
  
  try {
    const [r, sRes] = await Promise.all([
      getProducts({ featured: true, limit: 8 }),
      fetch('http://localhost:4000/api/settings', { cache: 'no-store' })
    ]);
    products = r?.data ?? [];
    if (sRes.ok) settings = await sRes.json();
  } catch { /* silent */ }

  const alignClass = (align: string = 'left') => align === 'center' ? 'text-center items-center mx-auto' : align === 'right' ? 'text-right items-end ml-auto' : 'text-left items-start mr-auto';
  const flexJustifyClass = (align: string = 'left') => align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start';

  const params = await searchParams;
  const isEditMode = params?.edit === 'true';
  const cookieStore = await cookies();
  const isAdmin = !!cookieStore.get('admin_token')?.value;
  const token = cookieStore.get('admin_token')?.value || '';

  // Render Puck Live Editor if edit=true and user is admin
  if (isEditMode && isAdmin) {
    let initialData = { 
      content: [
        {
          type: "HeaderBlock",
          props: { bgColor: "bg-white/95 dark:bg-[#020617]/95", textColor: "text-gray-700 dark:text-slate-300", menuAlign: "center", id: "default-header" }
        },
        {
          type: "HeroAccordion",
          props: {
            title: "BẢO VỆ CÔNG TRÌNH",
            subtitle: "Cách Nhiệt Toàn Diện",
            text: "Bảo vệ công trình khỏi sự khắc nghiệt của thời tiết với xốp XPS, PE Foam...",
            bgImage: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1920",
            overlayOpacity: 60,
            id: "default-hero"
          }
        },
        {
          type: "ProductGrid",
          props: {
            subtitle: "BỘ SƯU TẬP NỔI BẬT",
            title: "Sản Phẩm Của Chúng Tôi",
            align: "center",
            bgColor: "bg-zinc-50 dark:bg-[#111]",
            id: "default-products"
          }
        },
        {
          type: "FooterBlock",
          props: { bgColor: "bg-slate-900", textColor: "text-slate-300", id: "default-footer" }
        }
      ], 
      root: {} 
    };
    if (settings.home_builder_data) {
      try { 
        const parsed = JSON.parse(settings.home_builder_data); 
        if (parsed?.content?.length > 0) {
          initialData = parsed;
        }
      } catch {}
    }
    return <LiveEditor initialData={initialData} products={products} token={token} />;
  }

  // Render Puck Builder Data if available
  if (settings.home_builder_data) {
    try {
      const data = JSON.parse(settings.home_builder_data);
      if (data && data.content && data.content.length > 0) {
        // Create a custom config that injects our real products into ProductGrid
        const frontendConfig = {
          ...config,
          components: {
            ...config.components,
            ProductGrid: {
              ...config.components.ProductGrid,
              render: ({ subtitle, title, align }: any) => {
                const alignClass = align === 'center' ? 'text-center items-center mx-auto' : align === 'right' ? 'text-right items-end ml-auto' : 'text-left items-start mr-auto';
                const flexJustifyClass = align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start';

                return (
                  <section className="py-24 bg-zinc-50 dark:bg-[#111]">
                    <div className="container mx-auto px-6 max-w-[1400px]">
                      <div className={`flex flex-col mb-16 gap-6 ${flexJustifyClass}`}>
                        <div className={`max-w-2xl flex flex-col ${alignClass}`}>
                          <h2 className="text-sm font-bold tracking-[0.2em] text-brand-green uppercase mb-3">{subtitle}</h2>
                          <h3 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">{title}</h3>
                        </div>
                      </div>
                      
                      {products.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                          {products.map((p: Product) => {
                            const img = p.images?.[0] ?? 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600';
                            const price = p.price ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(p.price) : null;
                            const origPrice = p.originalPrice && p.originalPrice > p.price ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(p.originalPrice) : null;
                            const disc = p.discountPercent ?? (origPrice ? Math.round((1 - p.price / (p.originalPrice ?? 1)) * 100) : null);
                            
                            return (
                              <HomeProductCard 
                                key={p.id} 
                                p={p} 
                                img={img} 
                                price={price} 
                                origPrice={origPrice} 
                                disc={disc} 
                                unit={p.unit || p.attributes?.unit} 
                              />
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-20">
                          <p className="text-slate-500 uppercase tracking-widest text-sm">{t('updating')}</p>
                        </div>
                      )}
                    </div>
                  </section>
                );
              }
            }
          }
        };

        return (
          <main className="bg-white dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 selection:bg-brand-green selection:text-white min-h-screen">
            <Render config={frontendConfig as any} data={data} />
          </main>
        );
      }
    } catch {}
  }

  // Fallback to legacy homepage template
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
          <div className={`flex flex-col mb-16 gap-6 ${flexJustifyClass(settings.home_product_align)}`}>
            <div className={`max-w-2xl flex flex-col ${alignClass(settings.home_product_align)}`}>
              <h2 className="text-sm font-bold tracking-[0.2em] text-brand-green uppercase mb-3">{t('feat_collection')}</h2>
              <h3 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">{settings.home_product_title || t('feat_heading')}</h3>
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
                  <HomeProductCard 
                    key={p.id} 
                    p={p} 
                    img={img} 
                    price={price} 
                    origPrice={origPrice} 
                    disc={disc} 
                    unit={p.unit || p.attributes?.unit} 
                  />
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
