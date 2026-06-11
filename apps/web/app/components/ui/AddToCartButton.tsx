"use client";

import { useCartStore } from '../../store/cartStore';
import Link from 'next/link';
import { ShoppingCart, MessageSquare } from 'lucide-react';

export default function AddToCartButton({ product }: { product: any }) {
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({ ...product, quantity: 1 });
  };

  return (
    <div className="flex gap-2 w-full">
      <button
        onClick={handleAddToCart}
        title="Thêm vào giỏ hàng"
        className="flex items-center justify-center w-10 h-10 border-2 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:text-brand-green hover:border-brand-green hover:bg-brand-green/5 dark:hover:border-brand-green dark:hover:text-brand-green transition-all shrink-0"
      >
        <ShoppingCart className="w-4 h-4" />
      </button>
      <Link
        href="/lien-he"
        onClick={(e) => e.stopPropagation()}
        className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-brand-green hover:bg-brand-green-hover px-3 py-2 h-10 transition-colors"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        Liên hệ
      </Link>
    </div>
  );
}
