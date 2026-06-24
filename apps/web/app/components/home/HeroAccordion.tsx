"use client";

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function HeroAccordion({ texts }: { texts: any }) {
  const [activeId, setActiveId] = useState(1);

  const PANELS = [
    {
      id: 1,
      title: texts.panel1_title || 'Cách Âm Đỉnh Cao',
      subtitle: texts.panel1_sub || 'Vật Liệu Kiến Trúc',
      desc: texts.panel1_desc || 'Giải pháp triệt tiêu tiếng ồn hoàn hảo cho các không gian cần sự tĩnh lặng tuyệt đối như phòng thu, rạp phim, và nhà ở cao cấp.',
      img: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?q=80&w=1200',
      link: '/san-pham?category=cach-am',
      color: 'from-black/95 via-black/60 to-transparent',
    },
    {
      id: 2,
      title: texts.panel2_title || 'Tiêu Âm Thẩm Mỹ',
      subtitle: texts.panel2_sub || 'Nghệ Thuật Âm Học',
      desc: texts.panel2_desc || 'Gỗ tiêu âm đục lỗ, xẻ rãnh với vân gỗ tự nhiên sang trọng, mang lại chất lượng âm thanh hoàn mỹ và nét đẹp kiến trúc.',
      img: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1200',
      link: '/san-pham?category=tieu-am',
      color: 'from-slate-900/95 via-slate-900/60 to-transparent',
    },
    {
      id: 3,
      title: texts.panel3_title || 'Cách Nhiệt Toàn Diện',
      subtitle: texts.panel3_sub || 'Bảo Vệ Công Trình',
      desc: texts.panel3_desc || 'Bảo vệ công trình khỏi sự khắc nghiệt của thời tiết với xốp XPS, PE Foam và túi khí cách nhiệt, tiết kiệm năng lượng tối đa.',
      img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200',
      link: '/san-pham?category=cach-nhiet',
      color: 'from-zinc-900/95 via-zinc-900/60 to-transparent',
    },
  ];

  return (
    <section className="relative w-full h-[60vh] sm:h-[70vh] min-h-[500px] sm:min-h-[600px] flex flex-col lg:flex-row overflow-hidden bg-black">
      {PANELS.map((panel) => {
        const isActive = activeId === panel.id;

        return (
          <div
            key={panel.id}
            onMouseEnter={() => setActiveId(panel.id)}
            onClick={() => setActiveId(panel.id)}
            className={`relative h-full transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] cursor-pointer group flex-shrink-0 ${
              isActive 
                ? 'w-full lg:w-[80%] z-10' 
                : 'hidden lg:flex lg:w-[10%] opacity-60 hover:opacity-100'
            }`}
          >
            {/* Background Image */}
            <div className="absolute inset-0 w-full h-full">
              <Image
                src={panel.img}
                alt={panel.title}
                fill
                priority={isActive}
                className={`object-cover transition-transform duration-1000 ${
                  isActive ? 'scale-105' : 'scale-100 grayscale-[40%]'
                }`}
                sizes="(max-width: 1024px) 100vw, 80vw"
              />
              {/* Overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-t transition-opacity duration-500 ${
                  isActive ? `${panel.color} opacity-85` : 'bg-black/70 opacity-100'
                }`}
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
            </div>

            {/* Content for Active Panel */}
            <div
              className={`absolute bottom-0 left-0 p-6 sm:p-12 lg:p-20 flex flex-col justify-end h-full w-full max-w-3xl transition-all duration-700 delay-100 ${
                isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8 pointer-events-none'
              }`}
            >
              <p className="text-brand-orange font-semibold tracking-[0.2em] uppercase text-xs md:text-sm mb-3 drop-shadow-sm font-sans">
                {panel.subtitle}
              </p>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-normal font-serif text-white leading-[1.15] tracking-tight mb-4 drop-shadow-md">
                {panel.title}
              </h1>
              <div 
                className="text-sm sm:text-base text-cream/90 font-normal mb-6 max-w-xl drop-shadow line-clamp-3 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: panel.desc || "" }}
              />
              <div>
                <Link
                  href={panel.link}
                  className="inline-flex items-center justify-center px-8 py-3.5 bg-cream hover:bg-transparent border border-cream text-ink hover:text-cream font-bold uppercase tracking-widest text-xs transition-all duration-300"
                >
                  {texts.buy_now || 'MUA NGAY'}
                </Link>
              </div>
            </div>

            {/* Vertical Title for Inactive Panels (Desktop only) */}
            <div
              className={`absolute inset-0 hidden lg:flex items-center justify-center transition-all duration-500 ${
                !isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <h2 
                className="text-white font-bold tracking-widest uppercase text-xs drop-shadow-md whitespace-nowrap"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                {panel.title}
              </h2>
            </div>
            
            {/* Divider line */}
            <div className="absolute right-0 top-0 bottom-0 w-px bg-white/10 hidden lg:block" />
          </div>
        );
      })}

      {/* Mobile Dot Indicators */}
      <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center gap-2 lg:hidden">
        {PANELS.map((panel) => (
          <button
            key={panel.id}
            onClick={() => setActiveId(panel.id)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              activeId === panel.id ? 'w-6 bg-brand-orange' : 'w-1.5 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Sử dụng slide ${panel.id}`}
          />
        ))}
      </div>
    </section>
  );
}
