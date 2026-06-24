"use client";

import { useState, useMemo } from 'react';
import { ShoppingCart, Check, AlertCircle } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import WishlistButton from './WishlistButton';

interface Variant {
  id: number;
  sku: string;
  name: string;
  price: number | null;
  stock_quantity: number;
  image_url?: string | null;
  is_active: boolean;
  variant_attributes: string | Record<string, string> | null;
}

interface ProductPurchaseSectionProps {
  product: {
    id: number;
    name: string;
    price: number;
    originalPrice?: number | null;
    images: string[];
    sku: string;
    unit?: string | null;
    attributes?: any;
    shortDescription?: string | null;
    description?: string;
    stockQuantity?: number;
    variants: Variant[];
  };
}

function parseAttrs(v: Variant): Record<string, string> {
  if (!v.variant_attributes) return {};
  if (typeof v.variant_attributes === 'object') return v.variant_attributes as Record<string, string>;
  try { return JSON.parse(v.variant_attributes); } catch { return {}; }
}

export default function ProductPurchaseSection({ product }: ProductPurchaseSectionProps) {
  const addItem = useCartStore((s) => s.addItem);
  const setIsOpen = useCartStore((s) => s.setIsOpen);

  const activeVariants = useMemo(
    () => product.variants.filter((v) => v.is_active !== false),
    [product.variants]
  );

  // Build attribute map: { 'Màu sắc': ['Trắng', 'Đen'], 'Kích thước': ['S', 'M', 'L'] }
  // Only include keys that have at least one non-empty value across all variants
  const attrMap = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    activeVariants.forEach((v) => {
      const attrs = parseAttrs(v);
      Object.entries(attrs).forEach(([key, val]) => {
        if (!map[key]) map[key] = new Set();
        if (val) {
          const strVal = String(val).trim();
          if (strVal) map[key].add(strVal);
        }
      });
    });
    // Drop keys that ended up with no non-empty values
    return Object.fromEntries(
      Object.entries(map)
        .filter(([, s]) => s.size > 0)
        .map(([k, s]) => [k, Array.from(s)])
    );
  }, [activeVariants]);

  const attrKeys = Object.keys(attrMap);
  const hasVariants = activeVariants.length > 0 && attrKeys.length > 0;

  // Selected attribute values
  const [selected, setSelected] = useState<Record<string, string>>({});

  // Find matching variant for current selection
  const matchedVariant = useMemo(() => {
    if (!hasVariants) return null;
    return activeVariants.find((v) => {
      const attrs = parseAttrs(v);
      return attrKeys.every((k) => attrs[k] === selected[k]);
    }) ?? null;
  }, [selected, activeVariants, attrKeys, hasVariants]);

  // Check if a value is available given currently selected other attributes
  function isValueAvailable(key: string, val: string): boolean {
    return activeVariants.some((v) => {
      const attrs = parseAttrs(v);
      if (attrs[key] !== val) return false;
      return attrKeys.every((k) => {
        if (k === key) return true;
        if (!selected[k]) return true;
        return attrs[k] === selected[k];
      });
    });
  }

  // When there are no selectable attributes (all empty), use the single active variant directly
  const singleNoAttrVariant = !hasVariants && activeVariants.length > 0 ? activeVariants[0] : null;

  const effectiveVariant = matchedVariant ?? singleNoAttrVariant;
  const displayPrice = effectiveVariant?.price ?? product.price;
  const displayStock = effectiveVariant?.stock_quantity ?? product.stockQuantity ?? 0;
  const displaySku = effectiveVariant?.sku ?? product.sku;
  const inStock = displayStock > 0;

  const isSelectionComplete = attrKeys.every(k => selected[k]);

  function buildCartItem(openCart?: boolean) {
    if (hasVariants && !isSelectionComplete) return;
    const cartItem = {
      id: effectiveVariant ? `${product.id}-v${effectiveVariant.id}` : String(product.id),
      name: effectiveVariant?.name || product.name,
      price: displayPrice,
      image: effectiveVariant?.image_url || product.images?.[0] || '',
      quantity: 1,
      sku: displaySku,
      unit: product.unit || product.attributes?.unit,
      attributes: effectiveVariant ? parseAttrs(effectiveVariant) : product.attributes,
      description: product.shortDescription || '',
    };
    addItem(cartItem);
    if (openCart) setIsOpen(true);
  }

  return (
    <div className="space-y-6 mt-6">
      {hasVariants && (
        <div className="space-y-4">
          {attrKeys.map((key) => (
            <div key={key} className="flex flex-col gap-2">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{key}:</span>
              <div className="flex flex-wrap gap-2">
                {attrMap[key].map((val) => {
                  const isSelected = selected[key] === val;
                  const isAvailable = isValueAvailable(key, val);
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setSelected((prev) => {
                          if (prev[key] === val) {
                            const copy = { ...prev };
                            delete copy[key];
                            return copy;
                          }
                          return { ...prev, [key]: val };
                        });
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-150 ${
                        isSelected
                          ? 'border-brand-green text-brand-green bg-brand-green/[0.04] ring-1 ring-brand-green'
                          : isAvailable
                          ? 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-500'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900/50 opacity-60'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          
          <button type="button" onClick={() => setSelected({})} className="text-xs text-brand-green font-semibold hover:underline mt-2">
            Xóa tùy chọn
          </button>
        </div>
      )}

      {effectiveVariant && (
        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono">{effectiveVariant.sku}</span>
          <span className="w-px h-4 bg-slate-200 dark:bg-slate-700" />
          <span>Tồn kho: <strong className={inStock ? 'text-brand-green' : 'text-red-500'}>{displayStock}</strong></span>
        </div>
      )}

      {hasVariants && isSelectionComplete && !matchedVariant && (
        <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-700 dark:text-amber-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          Tổ hợp này hiện không có hàng
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch gap-3">
        <button
          type="button"
          disabled={!inStock || (hasVariants && !matchedVariant) || (hasVariants && !isSelectionComplete)}
          onClick={() => buildCartItem(false)}
          className={`flex-1 whitespace-nowrap h-12 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98] ${
            !inStock
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
              : 'bg-white dark:bg-slate-900 border-2 border-brand-green text-brand-green hover:bg-brand-green hover:text-white hover:shadow-md'
          }`}
        >
          <ShoppingCart className="w-5 h-5" />
          {!inStock ? 'Tạm hết hàng' : 'Thêm giỏ hàng'}
        </button>
        <button
          type="button"
          disabled={!inStock || (hasVariants && !matchedVariant) || (hasVariants && !isSelectionComplete)}
          onClick={() => buildCartItem(true)}
          className={`flex-1 whitespace-nowrap h-12 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] ${
            !inStock
              ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              : 'bg-brand-green hover:bg-brand-green-hover text-white hover:shadow-lg'
          }`}
        >
          {!inStock ? 'Liên hệ đặt trước' : 'Mua Ngay'}
        </button>
        <WishlistButton productId={product.id} />
      </div>

      {!inStock && (
        <p className="text-xs text-red-500 font-medium text-center">
          Sản phẩm hiện đang hết hàng tại kho. Vui lòng liên hệ Hotline/Zalo để đặt trước.
        </p>
      )}
    </div>
  );
}
