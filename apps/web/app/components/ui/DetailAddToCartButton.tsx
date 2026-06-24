"use client";

import { useCartStore } from '../../store/cartStore';
import { ShoppingCart } from 'lucide-react';
import WishlistButton from './WishlistButton';

export default function DetailAddToCartButton({ product }: { product: any }) {
  const addItem = useCartStore((state) => state.addItem);
  const setIsOpen = useCartStore((state) => state.setIsOpen);

  const handleAddToCart = () => {
    addItem({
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
  };

  return (
    <div className="flex flex-col sm:flex-row items-stretch gap-3 mt-6 w-full">
      <button 
        onClick={handleAddToCart}
        className="flex-1 h-12 bg-white border-2 border-brand-green text-brand-green hover:bg-brand-green hover:text-white px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
      >
        <ShoppingCart className="w-5 h-5" />
        Thêm giỏ hàng
      </button>
      <button 
        onClick={(e) => {
          e.preventDefault();
          addItem({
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
          setIsOpen(true);
        }}
        className="flex-1 h-12 bg-brand-green hover:bg-brand-green-hover text-white px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
      >
        Mua Ngay
      </button>
      <WishlistButton productId={Number(product.id)} />
    </div>
  );
}
