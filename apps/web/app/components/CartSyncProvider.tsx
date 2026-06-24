'use client';

import { useEffect, useRef } from 'react';
import { cartSync, useCartStore } from '../store/cartStore';
import {
  addServerCartItem, removeServerCartItem, updateServerCartItem,
  clearServerCart, getServerCart,
} from '../actions/cart';

export default function CartSyncProvider({ isAuthenticated }: { isAuthenticated: boolean }) {
  const prevAuth = useRef<boolean | null>(null);

  useEffect(() => {
    const prev = prevAuth.current;
    prevAuth.current = isAuthenticated;

    if (!isAuthenticated) {
      cartSync.onAdd = undefined;
      cartSync.onRemove = undefined;
      cartSync.onUpdate = undefined;
      cartSync.onClear = undefined;
      if (prev === true) {
        useCartStore.getState().initFromServer([]);
      }
      return;
    }

    cartSync.onAdd = (id, qty, price) => { addServerCartItem(id, qty, price).catch(console.error); };
    cartSync.onRemove = (id) => { removeServerCartItem(id).catch(console.error); };
    cartSync.onUpdate = (id, qty) => { updateServerCartItem(id, qty).catch(console.error); };
    cartSync.onClear = () => { clearServerCart().catch(console.error); };

    // Discard any guest items and load user's server cart
    useCartStore.getState().initFromServer([]);
    getServerCart()
      .then(serverItems => {
        useCartStore.getState().initFromServer(serverItems);
      })
      .catch(err => {
        console.error('[CartSync] Failed to load server cart:', err);
      });
  }, [isAuthenticated]);

  return null;
}
