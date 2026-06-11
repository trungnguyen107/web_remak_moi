import { ShieldCheck, Truck, HeadphonesIcon, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { getTranslation } from '../../i18n/server';
import HeroSlider from './HeroSlider';

export default async function Hero() {
  const t = await getTranslation();

  return (
    <section className="bg-white dark:bg-zinc-950 pt-6 pb-8 border-b border-slate-100 dark:border-zinc-800">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          
          {/* Main Slider (Takes 3 columns) */}
          <div className="lg:col-span-3 h-[360px] md:h-[420px]">
            <HeroSlider translations={{
              hero_title_1: t('hero_title_1'),
              hero_title_2: t('hero_title_2'),
              hero_desc: t('hero_desc'),
              buy_now: t('buy_now'),
            }} />
          </div>

          {/* Right sidebar banners (Takes 1 column) */}
          <div className="lg:col-span-1 flex flex-row lg:flex-col gap-4 h-[160px] sm:h-[200px] lg:h-[420px]">
            <Link href="/san-pham?category=cach-nhiet"
              className="relative flex-1 rounded-xl overflow-hidden group shadow border border-slate-200/50 dark:border-white/5 h-full block">
              <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: 'url("https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg")' }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-0 p-5 flex flex-col justify-end">
                <span className="text-white font-bold text-[10px] uppercase tracking-wider mb-1 bg-brand-orange w-max px-2 py-0.5 rounded shadow">Mua 10 Tặng 1</span>
                <h3 className="text-lg font-bold text-white leading-tight group-hover:text-brand-green transition-colors">Rockwool Cách Âm</h3>
              </div>
            </Link>

            <Link href="/san-pham?category=tieu-am"
              className="relative flex-1 rounded-xl overflow-hidden group shadow border border-slate-200/50 dark:border-white/5 h-full block">
              <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: 'url("https://www.tieuam.com/images/products/2016/06/24/resized/mut-phang_thumb_1466732490.jpg")' }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-0 p-5 flex flex-col justify-end">
                <span className="text-white font-bold text-[10px] uppercase tracking-wider mb-1 bg-red-600 w-max px-2 py-0.5 rounded shadow">Giảm 45%</span>
                <h3 className="text-lg font-bold text-white leading-tight group-hover:text-brand-green transition-colors">Mút Xốp Tiêu Âm</h3>
              </div>
            </Link>
          </div>
        </div>

        {/* Policies Bar */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 bg-white dark:bg-[#0f172a] border border-slate-100 dark:border-white/5 px-5 py-5 rounded-2xl shadow-sm">
          {[
            { icon: Truck, title: t('fast_delivery') || 'Giao Hàng Nhanh', sub: t('free_shipping') || 'Miễn phí nội thành' },
            { icon: ShieldCheck, title: t('authentic') || 'Cam Kết Chính Hãng', sub: t('refund_200') || 'Hoàn tiền 200% nếu giả' },
            { icon: CreditCard, title: t('easy_payment') || 'Thanh Toán Dễ Dàng', sub: t('cod_installment') || 'COD / Trả góp 0%' },
            { icon: HeadphonesIcon, title: t('support_247') || 'Hỗ Trợ 24/7', sub: '0936.106.338' },
          ].map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-green/10 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-brand-green" />
              </div>
              <div>
                <p className="font-bold text-slate-800 dark:text-slate-200 text-xs leading-tight mb-0.5">{title}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
