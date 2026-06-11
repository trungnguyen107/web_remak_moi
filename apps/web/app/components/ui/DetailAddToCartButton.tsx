"use client";

import { useCartStore } from '../../store/cartStore';
import { ShoppingCart, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DetailAddToCartButton({ product }: { product: any }) {
  const addItem = useCartStore((state) => state.addItem);
  const setIsOpen = useCartStore((state) => state.setIsOpen);
  const router = useRouter();

  const handleAddToCart = () => {
    addItem({ ...product, quantity: 1 });
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 mt-6">
      <button 
        onClick={handleAddToCart}
        className="flex-1 bg-white border-2 border-brand-green text-brand-green hover:bg-brand-green hover:text-white py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
      >
        <ShoppingCart className="w-5 h-5" />
        Thêm giỏ hàng
      </button>
      <button 
        onClick={(e) => {
          e.preventDefault();
          addItem({ ...product, quantity: 1 });
          setIsOpen(true);
        }}
        className="flex-1 bg-brand-green hover:bg-brand-green-hover text-white py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
      >
        Mua Ngay
      </button>
    </div>
  );
}
