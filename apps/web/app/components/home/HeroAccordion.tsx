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
      color: 'from-black/90 via-black/50 to-transparent',
    },
    {
      id: 2,
      title: texts.panel2_title || 'Tiêu Âm Thẩm Mỹ',
      subtitle: texts.panel2_sub || 'Nghệ Thuật Âm Học',
      desc: texts.panel2_desc || 'Gỗ tiêu âm đục lỗ, xẻ rãnh với vân gỗ tự nhiên sang trọng, mang lại chất lượng âm thanh hoàn mỹ và nét đẹp kiến trúc.',
      img: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1200',
      link: '/san-pham?category=tieu-am',
      color: 'from-slate-900/90 via-slate-900/50 to-transparent',
    },
    {
      id: 3,
      title: texts.panel3_title || 'Cách Nhiệt Toàn Diện',
      subtitle: texts.panel3_sub || 'Bảo Vệ Công Trình',
      desc: texts.panel3_desc || 'Bảo vệ công trình khỏi sự khắc nghiệt của thời tiết với xốp XPS, PE Foam và túi khí cách nhiệt, tiết kiệm năng lượng tối đa.',
      img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200',
      link: '/san-pham?category=cach-nhiet',
      color: 'from-zinc-900/90 via-zinc-900/50 to-transparent',
    },
  ];

  return (
    <section className="relative w-full h-[70vh] min-h-[600px] flex overflow-hidden bg-black">
      {PANELS.map((panel) => {
        const isActive = activeId === panel.id;

        return (
          <div
            key={panel.id}
            onMouseEnter={() => setActiveId(panel.id)}
            className={`relative h-full transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] cursor-pointer group flex-shrink-0 ${
              isActive ? 'w-[70%] sm:w-[80%]' : 'w-[15%] sm:w-[10%]'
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
                  isActive ? 'scale-105' : 'scale-100 grayscale-[50%]'
                }`}
                sizes="(max-width: 768px) 100vw, 80vw"
              />
              {/* Overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-t transition-opacity duration-500 ${
                  isActive ? `${panel.color} opacity-80` : 'bg-black/60 opacity-100'
                }`}
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
            </div>

            {/* Content for Active Panel */}
            <div
              className={`absolute bottom-0 left-0 p-6 md:p-12 lg:p-20 flex flex-col justify-end h-full max-w-3xl transition-all duration-700 delay-100 ${
                isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8 pointer-events-none'
              }`}
            >
              <p className="text-brand-green font-bold tracking-[0.3em] uppercase text-xs md:text-sm mb-4 drop-shadow-md">
                {panel.subtitle}
              </p>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white leading-[1.1] tracking-tight mb-6 drop-shadow-lg whitespace-nowrap">
                {panel.title}
              </h1>
              <p className="text-base md:text-lg text-white/90 font-light mb-8 max-w-xl drop-shadow line-clamp-3">
                {panel.desc}
              </p>
              <div>
                <Link
                  href={panel.link}
                  className="inline-flex items-center justify-center px-8 py-4 bg-brand-green hover:bg-green-600 text-white font-bold tracking-widest uppercase text-xs md:text-sm transition-all hover:scale-105"
                >
                  {texts.buy_now}
                </Link>
              </div>
            </div>

            {/* Vertical Title for Inactive Panels */}
            <div
              className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${
                !isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <h2 
                className="text-white font-bold tracking-widest uppercase text-sm sm:text-base drop-shadow-lg whitespace-nowrap"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                {panel.title}
              </h2>
            </div>
            
            {/* Divider line */}
            <div className="absolute right-0 top-0 bottom-0 w-px bg-white/20" />
          </div>
        );
      })}
    </section>
  );
}
