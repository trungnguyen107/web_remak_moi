"use client";

import React, { useState, useRef } from 'react';
import Image from 'next/image';

interface ProductImageGalleryProps {
  images: string[];
  name: string;
  discount: number | null;
  isFeatured: boolean;
}

const PLACEHOLDER = 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=600&auto=format&fit=crop';

export default function ProductImageGallery({ images, name, discount, isFeatured }: ProductImageGalleryProps) {
  const allImages = images.length > 0 ? images : [PLACEHOLDER];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZooming, setIsZooming] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedImage = allImages[selectedIndex];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setOrigin({ x, y });
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      {/* Main Image Viewport */}
      <div
        ref={containerRef}
        className="relative w-full aspect-square md:flex-1 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex items-center justify-center min-h-[350px] md:min-h-[500px]"
        style={{ cursor: isZooming ? 'zoom-out' : 'zoom-in' }}
        onMouseEnter={() => setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        onMouseMove={handleMouseMove}
      >
        {discount && (
          <div className="absolute top-6 left-6 z-10 bg-red-500 text-white text-base font-black px-4 py-2 rounded-xl shadow-lg transform -rotate-3 pointer-events-none">
            GIẢM {discount}%
          </div>
        )}
        {isFeatured && (
          <div className="absolute top-6 right-6 z-10 bg-brand-orange text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md uppercase tracking-widest pointer-events-none">
            HOT SALE
          </div>
        )}
        <img
          src={selectedImage}
          alt={name}
          draggable={false}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            padding: '2rem',
            transformOrigin: `${origin.x}% ${origin.y}%`,
            transform: isZooming ? 'scale(2.2)' : 'scale(1)',
            transition: isZooming ? 'transform 0.08s ease-out' : 'transform 0.25s ease',
            userSelect: 'none',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Thumbnails */}
      {allImages.length > 1 && (
        <div className="p-4 md:p-6 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedIndex(idx)}
                onMouseEnter={() => setSelectedIndex(idx)}
                type="button"
                className={`relative w-16 h-16 md:w-20 md:h-20 rounded-xl border-2 overflow-hidden bg-white dark:bg-slate-900 flex-shrink-0 transition-all shadow-sm ${
                  selectedIndex === idx
                    ? 'border-brand-green ring-2 ring-brand-green/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <Image
                  src={img}
                  alt={`${name} thumbnail ${idx + 1}`}
                  fill
                  className="object-cover p-1"
                  sizes="80px"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
