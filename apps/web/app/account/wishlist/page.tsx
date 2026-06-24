"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingCart, Trash2, Package } from 'lucide-react';
import { getWishlist, removeFromWishlistAction } from '../../actions/wishlist';
import { useCartStore } from '../../store/cartStore';

interface WishlistItem {
  id: number;
  addedAt: string;
  product: {
    id: number;
    name: string;
    slug: string;
    price: number | null;
    images: any;
    inStock: boolean;
    category: string | null;
  };
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const { addItem } = useCartStore();

  useEffect(() => {
    getWishlist().then(r => {
      if (r.success) setItems(r.items);
      setLoading(false);
    });
  }, []);

  const handleRemove = async (productId: number) => {
    setRemovingId(productId);
    await removeFromWishlistAction(productId);
    setItems(prev => prev.filter(i => i.product.id !== productId));
    setRemovingId(null);
  };

  const handleAddToCart = (item: WishlistItem) => {
    if (!item.product.price) return;
    const images = Array.isArray(item.product.images)
      ? item.product.images
      : typeof item.product.images === 'string'
      ? JSON.parse(item.product.images || '[]')
      : [];
    addItem({
      id: String(item.product.id),
      name: item.product.name,
      price: item.product.price,
      image: images[0] || '',
      quantity: 1,
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Heart className="w-5 h-5 text-brand-green" />
        <h1 className="text-xl font-bold text-slate-800">Sản phẩm yêu thích</h1>
        <span className="ml-auto text-sm text-slate-500">{items.length} sản phẩm</span>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-slate-300" />
          </div>
          <p className="text-slate-500 font-medium mb-2">Chưa có sản phẩm yêu thích</p>
          <p className="text-sm text-slate-400 mb-6">Thêm sản phẩm vào danh sách để xem lại sau.</p>
          <Link
            href="/san-pham"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand-green text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
          >
            <Package className="w-4 h-4" /> Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => {
            const images = Array.isArray(item.product.images)
              ? item.product.images
              : typeof item.product.images === 'string'
              ? JSON.parse(item.product.images || '[]')
              : [];
            const imgSrc = images[0] || '';

            return (
              <div key={item.id} className="flex gap-4 p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow transition-shadow">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                  {imgSrc ? (
                    <Image src={imgSrc} alt={item.product.name} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <Package className="w-6 h-6" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/san-pham/${item.product.slug}`}
                    className="font-semibold text-slate-800 hover:text-brand-green transition-colors line-clamp-2 text-sm leading-snug"
                  >
                    {item.product.name}
                  </Link>
                  {item.product.category && (
                    <p className="text-xs text-slate-400 mt-0.5">{item.product.category}</p>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      {item.product.price ? (
                        <p className="text-base font-bold text-brand-green">
                          {item.product.price.toLocaleString('vi-VN')}đ
                        </p>
                      ) : (
                        <p className="text-sm text-slate-500">Liên hệ</p>
                      )}
                      <span className={`text-xs ${item.product.inStock ? 'text-green-600' : 'text-red-500'}`}>
                        {item.product.inStock ? 'Còn hàng' : 'Hết hàng'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.product.price && item.product.inStock && (
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" /> Thêm vào giỏ
                        </button>
                      )}
                      <button
                        onClick={() => handleRemove(item.product.id)}
                        disabled={removingId === item.product.id}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                        title="Xóa khỏi yêu thích"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
