'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

const SLIDES = [
  {
    bg: 'https://www.tieuam.com/images/slideshow/2021/03/26/slideshow_large/giai_phap_cach_am_banner_1616745454.jpg',
    tag: 'NHÀ SẢN XUẤT & PHÂN PHỐI',
    h1: 'Vật Liệu Cách Âm',
    h1b: 'Cách Nhiệt Hàng Đầu',
    desc: 'Giải pháp âm học và nhiệt học toàn diện cho công trình công nghiệp và dân dụng trên toàn quốc',
    primary: { label: 'Xem Sản Phẩm', href: '/san-pham' },
    secondary: { label: 'Nhận Báo Giá', href: '/lien-he' },
  },
  {
    bg: 'https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg',
    tag: 'TIÊU ÂM CHUYÊN NGHIỆP',
    h1: 'Phòng Thu — Studio',
    h1b: 'Rạp Chiếu Phim',
    desc: 'Gỗ đục lỗ, foam tiêu âm, tấm sợi polyester — đạt chuẩn âm học cho mọi không gian',
    primary: { label: 'Tư Vấn Miễn Phí', href: '/lien-he' },
    secondary: { label: 'Xem Danh Mục', href: '/san-pham?category=tieu-am' },
  },
  {
    bg: 'https://www.tieuam.com/images/products/2021/04/18/resized/cement-xps-thumb_1618748259.jpg',
    tag: 'ISO 9001:2015',
    h1: 'Cách Nhiệt — Chống Cháy',
    h1b: 'Bảo Ôn Kho Lạnh',
    desc: 'Xốp XPS, Rockwool, PE Foam — tiết kiệm năng lượng tối đa cho nhà máy và kho lạnh',
    primary: { label: 'Nhận Báo Giá Ngay', href: '/lien-he' },
    secondary: { label: 'Xem Catalog', href: '/san-pham?category=cach-nhiet' },
  },
];

const STATS = [
  { num: '10.000+', label: 'Công trình' },
  { num: '15+', label: 'Năm kinh nghiệm' },
  { num: '63', label: 'Tỉnh thành' },
  { num: '24/7', label: 'Hỗ trợ kỹ thuật' },
];

export default function HeroFullWidth() {
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);

  const goTo = useCallback((idx: number) => {
    setFading(true);
    setTimeout(() => {
      setCurrent(((idx % SLIDES.length) + SLIDES.length) % SLIDES.length);
      setFading(false);
    }, 220);
  }, []);

  useEffect(() => {
    const t = setInterval(() => goTo(current + 1), 6000);
    return () => clearInterval(t);
  }, [current, goTo]);

  const slide = SLIDES[current];

  return (
    <section className="relative w-full bg-ink overflow-hidden">
      {/* ── Slide area ─────────────────────────────── */}
      <div className="relative h-[88vh] min-h-[560px] max-h-[800px]">

        {/* Background image */}
        <div
          className={`absolute inset-0 bg-cover bg-center scale-[1.04] transition-opacity duration-300 ${fading ? 'opacity-0' : 'opacity-100'}`}
          style={{ backgroundImage: `url("${slide.bg}")` }}
        />

        {/* Warm dark gradient — strong at bottom for editorial text */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/35 to-ink/15" />

        {/* Green left accent */}
        <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-brand-green z-10" />

        {/* ── Slide tag — top left ── */}
        <div className={`absolute top-8 left-8 z-10 transition-opacity duration-200 ${fading ? 'opacity-0' : 'opacity-100'}`}>
          <div className="inline-flex items-center gap-3">
            <div className="h-px w-8 bg-brand-green" />
            <span className="text-brand-green text-[10px] font-bold tracking-[0.25em] uppercase">
              {slide.tag}
            </span>
          </div>
        </div>

        {/* ── Vertical slide dots — right ── */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
              className={`w-[3px] transition-all duration-400 ${i === current ? 'h-10 bg-brand-green' : 'h-5 bg-white/25 hover:bg-white/50'}`}
            />
          ))}
        </div>

        {/* ── Editorial bottom content ── */}
        <div
          className={`absolute inset-x-0 bottom-0 z-10 px-6 sm:px-12 pb-10 transition-opacity duration-220 ${fading ? 'opacity-0' : 'opacity-100'}`}
        >
          {/* Big headline + CTA row */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">

            {/* H1 — editorial display size */}
            <h1 className="hero-enter font-heading font-black text-white leading-[0.9] tracking-tight"
              style={{ fontSize: 'clamp(2.4rem, 5.5vw, 5rem)' }}>
              {slide.h1}<br />
              <span className="hero-enter delay-200 text-brand-green">{slide.h1b}</span>
            </h1>

            {/* Right: desc + CTAs */}
            <div className="hero-enter delay-300 flex flex-col gap-4 lg:items-end shrink-0 lg:max-w-xs">
              <p className="text-white/60 text-sm leading-relaxed lg:text-right">{slide.desc}</p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={slide.primary.href}
                  className="bg-brand-green text-white font-bold px-7 py-3 text-xs uppercase tracking-widest hover:bg-brand-green-hover transition-colors"
                >
                  {slide.primary.label}
                </Link>
                <Link
                  href={slide.secondary.href}
                  className="border border-white/30 text-white font-bold px-5 py-3 text-xs uppercase tracking-widest hover:border-brand-green hover:text-brand-green transition-colors"
                >
                  {slide.secondary.label}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats strip ─────────────────────────────── */}
      <div className="bg-ink-2 border-t border-white/5">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/8">
            {STATS.map(({ num, label }) => (
              <div key={label} className="py-5 px-6 text-center">
                <p className="text-brand-green font-black text-2xl leading-none">{num}</p>
                <p className="text-warm-muted text-xs mt-1.5 tracking-wide">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
