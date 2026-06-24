"use client";

import { usePathname } from 'next/navigation';
import { Phone } from 'lucide-react';

export default function ZaloWidget() {
  const pathname = usePathname();

  // Hide on admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const phoneNumber = "0936106338";
  const displayPhone = "0936.106.338";

  return (
    <div className="fixed bottom-20 right-4 md:bottom-24 md:right-6 flex flex-col gap-3.5 z-40">
      {/* Hotline Button (Orange/Red with ripple) */}
      <a 
        href={`tel:${phoneNumber}`}
        className="relative w-11 h-11 md:w-14 md:h-14 bg-brand-orange hover:bg-brand-orange-hover rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:scale-110 group cursor-pointer"
      >
        <div className="absolute -left-36 bg-white text-slate-800 text-xs font-black px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-slate-100">
          Hotline: {displayPhone}
        </div>
        <Phone className="w-5 h-5 md:w-6 md:h-6 text-cream animate-bounce" />
        {/* Ripple Wave */}
        <span className="absolute inset-0 w-full h-full rounded-full border-4 border-brand-orange/40 animate-ping opacity-75"></span>
      </a>

      {/* Zalo Button (Blue with ripple) */}
      <a 
        href="https://zalo.me/746953828635673162"
        target="_blank" 
        rel="noopener noreferrer"
        className="relative w-11 h-11 md:w-14 md:h-14 bg-[#0068FF] hover:bg-[#0052cc] rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:scale-110 group"
      >
        <div className="absolute -left-32 bg-white text-slate-800 text-xs font-black px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-slate-100">
          Chat Zalo OA
        </div>
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 md:w-8 md:h-8 text-white">
          <path d="M21 11.5C21 16.1944 16.9706 20 12 20C10.7962 20 9.64687 19.7821 8.59997 19.3871C8.2435 19.2526 7.85437 19.2559 7.49842 19.3957L4.69837 20.496C4.15064 20.7112 3.61461 20.1873 3.82098 19.6385L4.85816 16.8805C4.98687 16.5383 4.98184 16.1585 4.84478 15.8202C4.30561 14.4893 4 13.0287 4 11.5C4 6.80558 8.02944 3 13 3C17.9706 3 22 6.80558 22 11.5Z" fill="currentColor"/>
        </svg>
        {/* Ripple Wave */}
        <span className="absolute inset-0 w-full h-full rounded-full border-4 border-[#0068FF]/40 animate-ping opacity-75 delay-300"></span>
      </a>
    </div>
  );
}
