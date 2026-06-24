"use client";

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { addToWishlistAction, removeFromWishlistAction, checkWishlistAction } from '../../actions/wishlist';
import { getCustomerSession } from '../../actions/auth';

export default function WishlistMiniButton({ productId }: { productId: number }) {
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

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
      className={`w-8 h-8 rounded-full shadow-md flex items-center justify-center transition-all bg-white dark:bg-zinc-800 border border-warm-border dark:border-white/5 active:scale-95 ${
        inWishlist ? 'text-red-500' : 'text-slate-400 hover:text-red-500'
      }`}
      title={inWishlist ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
    >
      <Heart className={`w-4 h-4 ${inWishlist ? 'fill-red-500' : ''}`} />
    </button>
  );
}
