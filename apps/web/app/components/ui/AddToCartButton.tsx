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
    <button
      onClick={handleAddToCart}
      className="w-full flex items-center justify-center gap-2 bg-brand-green hover:bg-brand-green-hover text-white font-bold py-2.5 px-4 rounded-lg transition-all shadow-sm active:scale-[0.98]"
    >
      <ShoppingCart className="w-4 h-4" />
      <span className="text-sm font-bold">Thêm vào giỏ hàng</span>
    </button>
  );
}
