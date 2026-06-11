'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
import Image from 'next/image';

const SLIDES = [
  {
    title1: 'VẬT LIỆU CÁCH ÂM',
    title2: 'SIÊU SALE LỚN NHẤT NĂM',
    desc: 'Bông khoáng Rockwool, bông thủy tinh Glasswool, gỗ tiêu âm. Giảm giá lên đến 40% cho đơn hàng dự án.',
    image: 'https://www.tieuam.com/images/slideshow/2021/03/26/slideshow_large/giai_phap_cach_am_banner_1616745454.jpg',
    link: '/san-pham?category=cach-am',
    cat: 'Cách âm',
    saleBadge: 'HOT SALE',
  },
  {
    title1: 'GIẢI PHÁP CÁCH NHIỆT',
    title2: 'GIẢM NHIỆT ĐỘ - GIẢM GIÁ SỐC',
    desc: 'Xốp XPS, tấm panel EPS, túi khí nhôm. Giảm nhiệt mái tôn lên đến 10°C. Mua 10 tặng 1.',
    image: 'https://www.tieuam.com/images/products/2021/04/18/resized/cement-xps-thumb_1618748259.jpg',
    link: '/san-pham?category=cach-nhiet',
    cat: 'Cách nhiệt',
    saleBadge: '-30%',
  },
  {
    title1: 'PHÒNG THU CHUYÊN NGHIỆP',
    title2: 'MÚT TIÊU ÂM GIÁ XƯỞNG',
    desc: 'Mút trứng, mút gai, vách gỗ tiêu âm Remak® SoundOFF. Hỗ trợ thiết kế & thi công trọn gói.',
    image: 'https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg',
    link: '/san-pham?category=tieu-am',
    cat: 'Tiêu âm',
    saleBadge: 'BEST SELLER',
  },
];

export default function HeroSlider({ translations }: { translations: any }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setCurrent(p => (p + 1) % SLIDES.length), 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full h-[360px] md:h-[420px] rounded-xl overflow-hidden shadow-lg border border-slate-200/50 dark:border-white/5 bg-slate-900 group">
      {SLIDES.map((slide, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
        >
          {/* Background Image */}
          <div className="absolute inset-0 z-0 bg-slate-900">
            <Image
              src={slide.image}
              alt={slide.title1}
              fill
              priority={i === 0}
              quality={95}
              sizes="100vw"
              className={`object-cover transition-transform duration-[8000ms] ease-linear opacity-80 ${i === current ? 'scale-105' : 'scale-100'}`}
            />
          </div>
          {/* Dynamic Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent z-0" />

          {/* Content */}
          <div className="relative z-10 h-full flex flex-col justify-center px-8 md:px-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.6)] animate-pulse">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="text-xs font-black uppercase tracking-widest">{slide.saleBadge}</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm">
                <span className="text-xs font-semibold text-white">{slide.cat} — Remak® Vietnam</span>
              </div>
            </div>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black font-heading leading-tight mb-4 text-white drop-shadow-xl max-w-xl">
              {slide.title1}
              <br />
              <span className="text-brand-orange drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{slide.title2}</span>
            </h1>

            <p className="text-sm md:text-base text-slate-200 mb-7 max-w-lg leading-relaxed font-medium drop-shadow-md border-l-2 border-brand-green pl-4">
              {slide.desc}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href={slide.link}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-red-600 to-brand-orange hover:from-red-500 hover:to-orange-500 text-white font-black uppercase tracking-wider rounded-lg transition-all text-sm shadow-[0_4px_20px_rgba(220,38,38,0.4)] hover:shadow-[0_4px_25px_rgba(220,38,38,0.6)] hover:-translate-y-0.5">
                MUA NGAY <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/lien-he"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold rounded-lg backdrop-blur-sm transition-all text-sm">
                Nhận tư vấn
              </Link>
            </div>
          </div>
        </div>
      ))}

      {/* Dots */}
      <div className="absolute bottom-5 left-0 right-0 z-20 flex justify-center gap-2">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === current ? 'w-7 bg-brand-green' : 'w-2 bg-white/50 hover:bg-white/80'}`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
