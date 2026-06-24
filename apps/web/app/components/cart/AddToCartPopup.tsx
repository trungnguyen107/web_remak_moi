"use client";

import { useEffect, useState } from 'react';
import { useCartStore } from '../../store/cartStore';
import { X, ShoppingBag, CheckCircle, CreditCard } from 'lucide-react';
import { useI18n } from '../I18nProvider';
import Link from 'next/link';

export default function AddToCartPopup() {
  const { 
    lastAddedItem, 
    setLastAddedItem, 
    setIsOpen: setCartOpen, 
    getTotalItems, 
    getTotalPrice,
    items,
    updateQuantity,
    removeItem
  } = useCartStore();
  
  const { formatPrice } = useI18n();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [popupZoom, setPopupZoom] = useState(false);
  const [popupOrigin, setPopupOrigin] = useState({ x: 50, y: 50 });

  if (!mounted || !lastAddedItem) return null;

  const cartItem = items.find(i => i.id === lastAddedItem.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleClose = () => {
    setLastAddedItem(null);
  };

  const handleViewCart = () => {
    setLastAddedItem(null);
    setCartOpen(true);
  };

  // Strip HTML utility
  const stripHtml = (htmlStr: string) => {
    if (!htmlStr) return '';
    return htmlStr.replace(/<[^>]*>/g, '').trim();
  };

  return (
    <>
      {/* Semi-transparent non-blur backdrop to close the drawer when clicking outside */}
      <div className="fixed inset-0 z-50 bg-black/25 dark:bg-black/40 transition-opacity" onClick={handleClose} />

      {/* Right Slide-over panel */}
      <div 
        className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-800 shadow-2xl border-l border-slate-200 dark:border-slate-700 flex flex-col animate-in slide-in-from-right duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Success Section */}
        <div className="bg-emerald-500 text-white px-6 py-5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 fill-white/20" />
            <span className="font-bold text-sm uppercase tracking-wider">Thêm vào giỏ hàng thành công</span>
          </div>
          <button 
            onClick={handleClose} 
            className="p-1.5 hover:bg-white/10 active:bg-white/20 rounded-full transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Detail Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Main Product Info */}
          <div className="flex flex-col items-center text-center pb-6 border-b border-slate-100 dark:border-slate-700/50">
            {(() => {
              let imgSrc = lastAddedItem.image || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop';
              if (typeof lastAddedItem.image === 'string' && lastAddedItem.image.startsWith('[')) {
                try {
                  const parsed = JSON.parse(lastAddedItem.image);
                  if (Array.isArray(parsed) && parsed.length > 0) {
                    imgSrc = parsed[0];
                  }
                } catch { /* ignore */ }
              }
              return (
                <>
                  <div
                    className="relative w-40 h-40 rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-700 mb-4"
                    style={{ cursor: popupZoom ? 'zoom-out' : 'zoom-in' }}
                    onMouseEnter={() => setPopupZoom(true)}
                    onMouseLeave={() => setPopupZoom(false)}
                    onMouseMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setPopupOrigin({
                        x: Math.round(((e.clientX - r.left) / r.width) * 100),
                        y: Math.round(((e.clientY - r.top) / r.height) * 100),
                      });
                    }}
                  >
                    <img
                      src={imgSrc}
                      alt={lastAddedItem.name}
                      draggable={false}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        padding: '1rem',
                        transformOrigin: `${popupOrigin.x}% ${popupOrigin.y}%`,
                        transform: popupZoom ? 'scale(2.2)' : 'scale(1)',
                        transition: popupZoom ? 'transform 0.08s ease-out' : 'transform 0.25s ease',
                        userSelect: 'none',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                </>
              );
            })()}
            
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg leading-snug max-w-sm">
              {lastAddedItem.name}
            </h3>
            
            <div className="flex flex-col items-center gap-3 mt-3">
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xl">
                {formatPrice(lastAddedItem.price)}
              </span>
              
              {/* Quantity Adjuster & Delete Option */}
              <div className="flex items-center gap-4 mt-1">
                <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 overflow-hidden shadow-sm">
                  <button 
                    onClick={() => {
                      if (quantity > 1) {
                        updateQuantity(lastAddedItem.id, quantity - 1);
                      } else {
                        removeItem(lastAddedItem.id);
                        handleClose();
                      }
                    }}
                    className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-bold text-lg"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-sm font-black text-slate-800 dark:text-slate-100">
                    {quantity}
                  </span>
                  <button 
                    onClick={() => updateQuantity(lastAddedItem.id, quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-bold text-lg"
                  >
                    +
                  </button>
                </div>
                
                <button 
                  onClick={() => {
                    removeItem(lastAddedItem.id);
                    handleClose();
                  }}
                  className="text-xs font-bold text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 hover:underline transition-colors"
                >
                  Xóa bỏ
                </button>
              </div>
            </div>
          </div>

          {/* Description Block */}
          {lastAddedItem.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-extrabold text-slate-400 dark:text-slate-505 uppercase tracking-widest">
                Giới thiệu sản phẩm
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                {stripHtml(lastAddedItem.description)}
              </p>
            </div>
          )}

          {/* Specifications / Attributes Block */}
          {(() => {
            const attrs = lastAddedItem.attributes;
            if (!attrs) return null;
            type AttrRow = { key: string; value: string };
            const renderVal = (v: any): string => {
              if (v == null) return '';
              if (typeof v === 'string' || typeof v === 'number') return String(v);
              if (Array.isArray(v)) return v.map(renderVal).filter(Boolean).join(', ');
              if (typeof v === 'object') {
                if (Array.isArray((v as any).values)) return (v as any).values.map(renderVal).filter(Boolean).join(', ');
                // Safely avoid String(object) = "[object Object]"
                const n = (v as any).name;
                if (typeof n === 'string' || typeof n === 'number') return String(n);
                const vv = (v as any).value;
                if (typeof vv === 'string' || typeof vv === 'number') return String(vv);
              }
              return '';
            };
            // Normalize: array OR {0:...,1:...} object → treat as array
            const attrArr: any[] | null = Array.isArray(attrs)
              ? attrs
              : (typeof attrs === 'object' && attrs &&
                 Object.keys(attrs).length > 0 &&
                 Object.keys(attrs).every(k => /^\d+$/.test(k)))
                ? Object.values(attrs)
                : null;
            const rows: AttrRow[] = attrArr
              ? attrArr.flatMap((a: any) => {
                  if (!a || typeof a !== 'object') return [];
                  const name = typeof a.name === 'string' ? a.name : '';
                  if (!name) return [];
                  const val = renderVal(Array.isArray(a.values) ? a.values : a.value ?? '');
                  return val ? [{ key: name, value: val }] : [];
                })
              : Object.entries(attrs as Record<string, any>)
                  .filter(([k]) => k.toLowerCase() !== 'unit' && k.toLowerCase() !== 'images')
                  .flatMap(([k, v]) => {
                    const val = renderVal(v);
                    return val ? [{ key: k, value: val }] : [];
                  });
            if (rows.length === 0) return null;
            return (
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold text-slate-400 dark:text-slate-505 uppercase tracking-widest">
                  Thông số sản phẩm
                </h4>
                <div className="bg-slate-50 dark:bg-slate-900/40 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
                  <table className="w-full text-xs text-left border-collapse">
                    <tbody>
                      {rows.map(({ key, value }, idx) => (
                        <tr key={`${key}-${idx}`}
                          className={`${idx % 2 === 0 ? 'bg-white/40 dark:bg-slate-900/20' : 'bg-transparent'} border-b border-slate-150/40 dark:border-slate-800/40 last:border-0`}>
                          <td className="px-4 py-2.5 font-semibold text-slate-500 dark:text-slate-400 w-1/3">{key}</td>
                          <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200 font-medium">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* Cart Status Summary Card */}
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-100 dark:border-slate-800/80 space-y-3">
            <h4 className="text-xs font-extrabold text-slate-400 dark:text-slate-505 uppercase tracking-widest">
              Tóm tắt giỏ hàng
            </h4>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 dark:text-slate-400">Tổng số lượng vật tư:</span>
              <strong className="text-slate-800 dark:text-slate-200 font-bold">{getTotalItems()} sản phẩm</strong>
            </div>
            <div className="flex justify-between items-center text-sm pt-2 border-t border-slate-200/50 dark:border-slate-800/50">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Tổng tiền (Tạm tính):</span>
              <strong className="text-brand-orange text-base font-extrabold">{formatPrice(getTotalPrice())}</strong>
            </div>
          </div>

        </div>

        {/* Action Drawer Footer */}
        <div className="border-t border-slate-200 dark:border-slate-700 p-6 bg-slate-50 dark:bg-slate-900/30 space-y-3">
          <Link 
            href="/checkout"
            onClick={handleClose}
            className="w-full py-3.5 bg-brand-green hover:bg-brand-green-hover !text-white hover:!text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-[0.99] text-sm tracking-wider uppercase"
          >
            <CreditCard className="w-4 h-4" /> Thanh toán ngay
          </Link>
          
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={handleViewCart}
              className="py-3 bg-emerald-50 hover:bg-emerald-100 text-brand-green border border-emerald-200 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 dark:border-emerald-900/30 dark:text-emerald-400 font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors text-xs"
            >
              <ShoppingBag className="w-4 h-4" /> Xem giỏ hàng
            </button>
            <button 
              onClick={handleClose}
              className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200 font-semibold rounded-xl flex items-center justify-center transition-colors text-xs"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        </div>

      </div>
    </>
  );
}
