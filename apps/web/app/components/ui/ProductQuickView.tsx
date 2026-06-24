"use client";

import React, { useState } from 'react';
import { X, ShoppingCart, Info, Phone } from 'lucide-react';
import Link from 'next/link';
import { useCartStore } from '../../store/cartStore';

export default function ProductQuickView({ product, onClose }: { product: any, onClose: () => void }) {
  const [selectedImage, setSelectedImage] = useState(product.images?.[0] || '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative" onClick={e => e.stopPropagation()}>
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-slate-100 rounded-full z-10 transition-colors">
          <X className="w-5 h-5 text-slate-700" />
        </button>

        {/* Image Gallery */}
        <div className="w-full md:w-1/2 bg-slate-50 p-6 flex flex-col">
          <div className="aspect-square rounded-xl overflow-hidden bg-white border border-slate-100 mb-4 relative">
            <img src={selectedImage} alt={product.name} className="w-full h-full object-contain" />
            {product.originalPrice && product.price < product.originalPrice && (
              <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                -{Math.round((1 - product.price / product.originalPrice) * 100)}%
              </div>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {product.images?.map((img: string, idx: number) => (
              <button key={idx} onClick={() => setSelectedImage(img)} className={`flex-shrink-0 w-16 h-16 rounded-lg border-2 overflow-hidden ${selectedImage === img ? 'border-brand-green' : 'border-transparent'}`}>
                <img src={img} className="w-full h-full object-cover" alt="" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Details */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col h-full overflow-y-auto">
          <div className="text-xs font-semibold text-brand-green uppercase tracking-wider mb-2">
            {product.category?.name || 'Sản phẩm'}
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2 leading-tight">
            {product.name}
          </h2>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-sm text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded">
              SKU: {product.sku}
            </span>
          </div>

          <div className="flex items-end gap-3 mb-6">
            {product.price && Number(product.price) > 0 ? (
              <>
                <div className="text-3xl font-bold text-brand-green">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(product.price)}
                </div>
                {!!product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                  <div className="text-lg text-slate-400 line-through mb-1">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(product.originalPrice)}
                  </div>
                )}
              </>
            ) : (
              <div className="text-2xl font-bold text-slate-500">Liên hệ báo giá</div>
            )}
          </div>

          {product.flashSale && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-red-900 animate-pulse">
              <span className="font-extrabold text-sm flex items-center gap-1.5">⚡ ĐANG TRONG FLASH SALE</span>
              <span className="text-xs bg-red-600 text-white font-bold px-2 py-0.5 rounded">-{Math.round((1 - product.price / (product.originalPrice || 1)) * 100)}%</span>
            </div>
          )}

          <div className="prose prose-sm text-slate-600 mb-6">
            <p>{product.shortDescription || product.description?.substring(0, 150) + '...'}</p>
          </div>

          {product.product_variants && product.product_variants.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-bold text-slate-800 mb-2">Tùy chọn:</h4>
              <div className="flex flex-wrap gap-2">
                {product.product_variants.map((v: any) => (
                  <button key={v.id} className="px-3 py-1.5 text-sm border rounded-lg border-slate-200 hover:border-brand-green hover:text-brand-green transition-colors text-slate-700">
                    {v.variant_name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto space-y-3">
            {product.price && Number(product.price) > 0 ? (
              <button 
                onClick={() => {
                  useCartStore.getState().addItem({
                    id: String(product.id),
                    name: product.name,
                    price: product.price,
                    image: product.images?.[0] || '',
                    quantity: 1,
                    sku: product.sku,
                    unit: product.unit || product.attributes?.unit,
                    attributes: product.attributes,
                    description: product.shortDescription || product.description
                  });
                  onClose();
                }}
                className="w-full bg-brand-green hover:bg-green-700 text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <ShoppingCart className="w-5 h-5" />
                Thêm vào giỏ hàng
              </button>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <Link href={`/san-pham/${product.slug}`} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors">
                <Info className="w-4 h-4" /> Chi tiết
              </Link>
              <Link href="https://zalo.me/746953828635673162" target="_blank" rel="noopener noreferrer" className={`font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors ${!product.price || Number(product.price) === 0 ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-amber-100 hover:bg-amber-200 text-amber-700'}`}>
                <Phone className="w-4 h-4" /> Báo giá sỉ
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
