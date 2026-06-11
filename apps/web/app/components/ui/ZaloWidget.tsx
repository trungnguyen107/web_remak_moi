"use client";

import { usePathname } from 'next/navigation';
import Image from 'next/image';

export default function ZaloWidget() {
  const pathname = usePathname();

  // Hide on admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <a 
      href="https://zalo.me/84938993665" 
      target="_blank" 
      rel="noopener noreferrer"
      className="fixed bottom-24 right-6 w-14 h-14 bg-[#0068FF] hover:bg-[#0052cc] rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:scale-110 z-40 group"
    >
      <div className="absolute -left-32 bg-white text-slate-800 text-xs font-bold px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        Chat Zalo OA
      </div>
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-white">
        <path d="M21 11.5C21 16.1944 16.9706 20 12 20C10.7962 20 9.64687 19.7821 8.59997 19.3871C8.2435 19.2526 7.85437 19.2559 7.49842 19.3957L4.69837 20.496C4.15064 20.7112 3.61461 20.1873 3.82098 19.6385L4.85816 16.8805C4.98687 16.5383 4.98184 16.1585 4.84478 15.8202C4.30561 14.4893 4 13.0287 4 11.5C4 6.80558 8.02944 3 13 3C17.9706 3 22 6.80558 22 11.5Z" fill="currentColor"/>
      </svg>
      {/* Ripple Effect */}
      <span className="absolute w-full h-full rounded-full border-2 border-[#0068FF] animate-ping opacity-75"></span>
    </a>
  );
}
