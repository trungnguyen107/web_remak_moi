"use client";

import { useCartStore } from '../../store/cartStore';
import { ShoppingCart } from 'lucide-react';

export default function QuickAddOverlay({ product, image }: { product: any, image: string }) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        addItem({
          id: product.id,
          name: product.name,
          price: product.price || 'Liên hệ',
          image: image,
          quantity: 1
        });
      }}
      className="absolute bottom-4 right-4 bg-brand-orange hover:bg-orange-600 text-white p-3 rounded-full shadow-lg transition-transform duration-300 z-20 hover:scale-110 flex items-center justify-center"
      title="Thêm vào giỏ hàng"
    >
      <ShoppingCart className="w-4 h-4" />
    </button>
  );
}
