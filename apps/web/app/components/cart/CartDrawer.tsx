"use client";

import { useCartStore } from '../../store/cartStore';
import { X, Minus, Plus, ShoppingCart, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '../I18nProvider';
import { useEffect } from 'react';

export default function CartDrawer({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, getTotalPrice } = useCartStore();
  const pathname = usePathname();
  const { formatPrice } = useI18n();

  useEffect(() => {
    if (typeof window !== 'undefined' && 'INITIAL_AUTH' in window) {
      useCartStore.getState().setIsAuthenticated(!!(window as any).INITIAL_AUTH);
    }
  }, []);

  if (!isOpen || pathname?.startsWith('/admin')) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 z-50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsOpen(false)}
      />
      
      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-brand-green" />
            Giỏ hàng ({items.reduce((acc, item) => acc + item.quantity, 0)})
          </h2>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-10 h-10 text-slate-300" />
              </div>
              <div>
                <p className="text-slate-900 font-medium text-lg">Giỏ hàng trống</p>
                <p className="text-slate-500 text-sm mt-1">Chưa có sản phẩm nào được chọn để báo giá.</p>
              </div>
              <Link 
                href="/san-pham"
                onClick={() => setIsOpen(false)}
                className="mt-4 px-6 py-2 bg-brand-green text-white rounded-md font-medium hover:bg-brand-green-hover transition-colors"
              >
                Tiếp tục xem sản phẩm
              </Link>
            </div>
          ) : (
            <ul className="space-y-6">
              {items.map((item) => {
                let imgSrc = item.image || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop';
                if (typeof item.image === 'string' && item.image.startsWith('[')) {
                  try {
                    const parsed = JSON.parse(item.image);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                      imgSrc = parsed[0];
                    }
                  } catch { /* ignore */ }
                }
                
                return (
                <li key={item.id} className="flex gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                  <div className="relative w-20 h-20 rounded-md overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200 group/img">
                    <Image src={imgSrc} alt={item.name} fill className="object-cover group-hover/img:scale-150 transition-transform duration-300 origin-center" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900 line-clamp-1">{item.name}</h3>
                      <p className="text-sm font-medium text-brand-orange mt-1">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-slate-200 rounded-md bg-white">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium text-slate-900">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-xs font-medium text-slate-400 hover:text-red-500 underline underline-offset-2 transition-colors"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                </li>
              )})}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 p-6 bg-slate-50">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-600 font-medium">Tổng cộng (Tạm tính)</span>
              <span className="text-xl font-bold text-brand-orange">{formatPrice(getTotalPrice())}</span>
            </div>
            <div className="flex gap-3">
              <Link 
                href="/checkout" 
                onClick={() => setIsOpen(false)}
                className="flex-1 bg-brand-green hover:bg-brand-green-hover !text-white hover:!text-white font-semibold py-3 px-4 rounded-md flex items-center justify-center transition-colors shadow-sm text-sm"
              >
                Thanh toán
              </Link>
              <Link 
                href="/bao-gia" 
                onClick={() => setIsOpen(false)}
                className="flex-1 bg-brand-orange hover:bg-orange-600 !text-white hover:!text-white font-semibold py-3 px-4 rounded-md flex items-center justify-center gap-1 transition-colors shadow-sm text-sm"
              >
                Báo giá sỉ
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <p className="text-xs text-center text-slate-500 mt-3">
              Kỹ sư Remak sẽ liên hệ bóc tách khối lượng cho dự án của bạn
            </p>
          </div>
        )}
      </div>
    </>
  );
}
