'use client';

import { useEffect } from 'react';
import { cartSync, useCartStore } from '../store/cartStore';
import {
  addServerCartItem, removeServerCartItem, updateServerCartItem,
  clearServerCart, getServerCart, mergeServerCart,
} from '../actions/cart';

export default function CartSyncProvider({ isAuthenticated }: { isAuthenticated: boolean }) {
  useEffect(() => {
    if (!isAuthenticated) {
      cartSync.onAdd = undefined;
      cartSync.onRemove = undefined;
      cartSync.onUpdate = undefined;
      cartSync.onClear = undefined;
      return;
    }

    // Wire up background server sync for logged-in customers
    cartSync.onAdd = (id, qty, price) => { addServerCartItem(id, qty, price).catch(console.error); };
    cartSync.onRemove = (id) => { removeServerCartItem(id).catch(console.error); };
    cartSync.onUpdate = (id, qty) => { updateServerCartItem(id, qty).catch(console.error); };
    cartSync.onClear = () => { clearServerCart().catch(console.error); };

    // Load / merge server cart on authentication
    const localItems = useCartStore.getState().items;
    if (localItems.length > 0) {
      // Merge local (guest) items into server cart, then use server state
      mergeServerCart(localItems).then(merged => {
        if (merged.length > 0) useCartStore.getState().initFromServer(merged);
      }).catch(console.error);
    } else {
      // No local items — just pull whatever is on the server
      getServerCart().then(serverItems => {
        if (serverItems.length > 0) useCartStore.getState().initFromServer(serverItems);
      }).catch(console.error);
    }
  }, [isAuthenticated]);

  return null;
}
