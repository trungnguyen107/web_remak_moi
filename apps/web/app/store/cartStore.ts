import { create } from 'zustand';

export interface CartItem {
  id: string;
  name: string;
  price: number | 'Liên hệ';
  quantity: number;
  image: string;
  sku?: string;
  unit?: string;
  attributes?: Record<string, any>;
  description?: string;
}

export type CartSyncHandlers = {
  onAdd?: (id: number, qty: number, price: number) => void;
  onRemove?: (id: number) => void;
  onUpdate?: (id: number, qty: number) => void;
  onClear?: () => void;
};
export const cartSync: CartSyncHandlers = {};

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  isAuthenticated: boolean;
  lastAddedItem: CartItem | null;
  setIsAuthenticated: (auth: boolean) => void;
  setLastAddedItem: (item: CartItem | null) => void;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  setIsOpen: (isOpen: boolean) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  initFromServer: (items: CartItem[]) => void;
}

export const useCartStore = create<CartStore>()((set, get) => ({
  items: [],
  isOpen: false,
  isAuthenticated: false,
  lastAddedItem: null,
  setIsAuthenticated: (auth) => set({ isAuthenticated: auth }),
  setLastAddedItem: (item) => set({ lastAddedItem: item }),
  addItem: (item) => {
    set((state) => {
      const normalizedItem = { ...item, id: String(item.id) };
      const existingItem = state.items.find((i) => i.id === normalizedItem.id);
      const currentTotal = state.items.reduce((total, i) => total + i.quantity, 0);

      const limit = state.isAuthenticated ? 100 : 20;
      if (currentTotal + normalizedItem.quantity > limit) {
        if (typeof window !== 'undefined') alert(`Giới hạn mua sắm: Khách vãng lai tối đa 20 sản phẩm, khách hàng đăng nhập tối đa 100 sản phẩm. Bạn đang vượt quá giới hạn. Nếu có nhu cầu lớn hơn, vui lòng chuyển sang Báo giá sỉ hoặc liên hệ trực tiếp với Remak.`);
        return state;
      }

      if (existingItem) {
        return {
          items: state.items.map((i) =>
            i.id === normalizedItem.id ? { ...i, quantity: i.quantity + normalizedItem.quantity } : i
          ),
          lastAddedItem: normalizedItem
        };
      }
      return { items: [...state.items, normalizedItem], lastAddedItem: normalizedItem };
    });
    cartSync.onAdd?.(parseInt(String(item.id)) || 0, item.quantity, typeof item.price === 'number' ? item.price : 0);
  },
  removeItem: (id) => {
    const stringId = String(id);
    set((state) => ({
      items: state.items.filter((i) => i.id !== stringId)
    }));
    cartSync.onRemove?.(parseInt(stringId) || 0);
  },
  updateQuantity: (id, quantity) => {
    const stringId = String(id);
    set((state) => {
      const item = state.items.find(i => i.id === stringId);
      if (!item) return state;

      const currentTotal = state.items.reduce((total, i) => total + i.quantity, 0);
      const newTotal = currentTotal - item.quantity + quantity;

      const limit = state.isAuthenticated ? 100 : 20;
      if (newTotal > limit && quantity > item.quantity) {
        if (typeof window !== 'undefined') alert(`Giới hạn mua sắm: Khách vãng lai tối đa 20 sản phẩm, khách hàng đăng nhập tối đa 100 sản phẩm. Bạn đang vượt quá giới hạn. Nếu có nhu cầu lớn hơn, vui lòng chuyển sang Báo giá sỉ hoặc liên hệ trực tiếp với Remak.`);
        return state;
      }

      return {
        items: state.items.map((i) =>
          i.id === stringId ? { ...i, quantity: Math.max(1, quantity) } : i
        )
      };
    });
    cartSync.onUpdate?.(parseInt(stringId) || 0, quantity);
  },
  clearCart: () => {
    set({ items: [] });
    cartSync.onClear?.();
  },
  setIsOpen: (isOpen) => set({ isOpen }),
  getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),
  getTotalPrice: () => get().items.reduce((total, item) => {
    if (typeof item.price === 'number') {
      return total + item.price * item.quantity;
    }
    return total;
  }, 0),
  initFromServer: (items) => set({ items }),
}));
