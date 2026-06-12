"use client";

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { addToWishlistAction, removeFromWishlistAction, checkWishlistAction } from '../../actions/wishlist';
import { getCustomerSession } from '../../actions/auth';

export default function WishlistButton({ productId }: { productId: number }) {
  const [inWishlist, setInWishlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    getCustomerSession().then(session => {
      if (!session) { setLoading(false); return; }
      setIsLoggedIn(true);
      checkWishlistAction(productId).then(r => {
        setInWishlist(r.inWishlist);
        setLoading(false);
      });
    });
  }, [productId]);

  const handleToggle = async () => {
    if (!isLoggedIn) {
      window.location.href = '/login';
      return;
    }
    setLoading(true);
    if (inWishlist) {
      await removeFromWishlistAction(productId);
      setInWishlist(false);
    } else {
      await addToWishlistAction(productId);
      setInWishlist(true);
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      title={inWishlist ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
      className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all disabled:opacity-50 ${
        inWishlist
          ? 'border-red-300 bg-red-50 text-red-500 hover:bg-red-100'
          : 'border-slate-200 bg-white text-slate-500 hover:border-red-300 hover:text-red-400'
      }`}
    >
      <Heart className={`w-5 h-5 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
      <span className="text-sm font-semibold">{inWishlist ? 'Đã thích' : 'Yêu thích'}</span>
    </button>
  );
}
