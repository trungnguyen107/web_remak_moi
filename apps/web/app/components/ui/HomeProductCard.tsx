"use client";

import Image from 'next/image';
import Link from 'next/link';

export default function HomeProductCard({ p, img, price, origPrice, disc, unit }: any) {
  const hasPrice = !!p.price && Number(p.price) > 0;

  return (
    <Link
      href={`/san-pham/${p.slug}`}
      className="group block bg-white dark:bg-[#141312] border border-[#e5e2db] dark:border-white/5 rounded-sm overflow-hidden transition-all duration-200 hover:border-[#2e4a3e] dark:hover:border-[#2e4a3e] hover:shadow-[0_4px_24px_rgba(46,74,62,0.10)] dark:hover:shadow-[0_4px_24px_rgba(46,74,62,0.25)]"
    >
      {/* Image area — white bg isolates the product cleanly */}
      <div className="relative aspect-[4/3] bg-white dark:bg-[#1a1917] overflow-hidden">
        <Image
          src={img}
          alt={p.name}
          fill
          className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04]"
          sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw"
        />

        {/* Badges — top-left stack */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {p.flashSale && (
            <span className="inline-flex items-center gap-0.5 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 tracking-wide uppercase rounded-[2px]">
              ⚡ Flash sale
            </span>
          )}
          {!p.flashSale && disc && (
            <span className="bg-[#c87a53] text-white text-[10px] font-bold px-2 py-0.5 tracking-wide uppercase rounded-[2px]">
              -{disc}%
            </span>
          )}
        </div>

        {/* Category tag — bottom right */}
        {p.category?.name && (
          <div className="absolute bottom-0 right-0 bg-[#2e4a3e] text-white text-[9px] font-semibold px-2.5 py-1 uppercase tracking-widest pointer-events-none">
            {p.category.name}
          </div>
        )}
      </div>

      {/* Info area */}
      <div className="px-3.5 pt-3 pb-0">
        <h4 className="text-[13px] font-semibold text-[#1a1917] dark:text-[#f4f3ef] leading-snug line-clamp-2 group-hover:text-[#2e4a3e] dark:group-hover:text-emerald-400 transition-colors duration-150">
          {p.name}
        </h4>
      </div>

      {/* Price strip — ruled top border acts as catalog separator */}
      <div className="mx-3.5 mt-2.5 mb-0 border-t border-[#e5e2db] dark:border-white/5" />

      <div className="relative px-3.5 pt-2.5 pb-3.5 flex items-end justify-between min-h-[52px]">
        {/* Price block */}
        <div className="flex flex-col gap-0.5">
          {hasPrice ? (
            <>
              <span className="text-[15px] font-bold text-[#2e4a3e] dark:text-emerald-400 leading-none">
                {price}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                {unit && (
                  <span className="text-[11px] text-[#8b8279] dark:text-[#9f9e9a]">/ {unit}</span>
                )}
                {origPrice && (
                  <span className="text-[11px] text-[#8b8279] dark:text-[#9f9e9a] line-through">{origPrice}</span>
                )}
              </div>
            </>
          ) : (
            <span className="text-[13px] font-semibold text-[#8b8279] dark:text-[#9f9e9a] italic">
              Liên hệ báo giá
            </span>
          )}
        </div>

        {/* "Xem chi tiết →" — slides in from right on hover */}
        <span
          className="text-[11px] font-semibold text-[#2e4a3e] dark:text-emerald-400 whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 ease-out"
          aria-hidden="true"
        >
          Xem chi tiết&nbsp;→
        </span>
      </div>
    </Link>
  );
}
