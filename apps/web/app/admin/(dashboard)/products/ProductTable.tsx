"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Edit, Trash2, Search, CheckCircle2, XCircle, Image as ImageIcon } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
const PLACEHOLDER = 'https://images.unsplash.com/photo-1504307651254-18bbc8c9d7d1?q=80&w=600&auto=format&fit=crop';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

function parseImages(raw: any): string[] {
  if (Array.isArray(raw)) {
    return raw.map((img: any) => (typeof img === 'string' ? img : img?.image_url ?? img?.url ?? '')).filter(Boolean);
  }
  if (typeof raw === 'string') {
    try { return parseImages(JSON.parse(raw)); } catch { return []; }
  }
  return [];
}

function getVariantRows(products: any[], searchTerm: string, selectedCategory: string) {
  const needle = searchTerm.trim().toLowerCase();
  return products.flatMap((p: any) => {
    const baseRow = {
      key: `product-${p.id}`,
      kind: 'product',
      product: p,
      variant: null,
    };

    const variants = Array.isArray(p.variants) ? p.variants : [];
    const variantRows = variants.map((variant: any) => ({
      key: `variant-${p.id}-${variant.id ?? variant.sku ?? variant.name}`,
      kind: 'variant',
      product: p,
      variant,
    }));

    const allRows = [baseRow, ...variantRows];
    return allRows.filter((row: any) => {
      const category = row.product.category || 'Chưa phân loại';
      if (selectedCategory !== 'Tất cả' && category !== selectedCategory) return false;
      if (!needle) return true;

      const texts = row.kind === 'variant'
        ? [
            row.variant?.name,
            row.variant?.variant_name,
            row.variant?.sku,
            row.variant?.variant_attributes ? JSON.stringify(row.variant.variant_attributes) : '',
            row.product?.name,
            row.product?.sku,
            row.product?.slug,
          ]
        : [
            row.product?.name,
            row.product?.sku,
            row.product?.slug,
            row.product?.category,
            ...(variants.flatMap((v: any) => [
              v.name,
              v.variant_name,
              v.sku,
              v.variant_attributes ? JSON.stringify(v.variant_attributes) : '',
            ])),
          ];

      return texts.some((t: any) => String(t || '').toLowerCase().includes(needle));
    });
  });
}

export default function ProductTable({ initialProducts }: { initialProducts: any[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const rows = getVariantRows(products, searchTerm, selectedCategory);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Xóa sản phẩm "${name}"?\nHành động này không thể hoàn tác.`)) return;
    setDeletingId(id);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/products/admin/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Xóa thất bại');
      }
      if (data.message) {
        alert(data.message);
      }
      setProducts(prev => prev.filter(p => String(p.id) !== id));
      setSelectedIds(prev => prev.filter(i => i !== id && !i.startsWith(`variant-${id}-`)));
    } catch (e: any) {
      alert('Lỗi: ' + e.message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds(e.target.checked ? rows.map((r: any) => r.key) : []);
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Quản lý Sản phẩm</h1>
        <div className="flex items-center gap-3">
          {selectedIds.length > 0 && (
            <button className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              Đồng bộ ERP ({selectedIds.length})
            </button>
          )}
          <Link href="/admin/products/new" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold shadow-sm transition-colors">
            <Plus className="w-4 h-4" />
            Thêm sản phẩm mới
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên, SKU hoặc biến thể..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-slate-200 rounded-lg text-sm px-4 py-2 bg-white focus:outline-none focus:border-brand-green"
          >
            <option value="Tất cả">Tất cả danh mục</option>
            <option value="Cách âm">Cách âm</option>
            <option value="Cách nhiệt">Cách nhiệt</option>
            <option value="Tiêu âm">Tiêu âm</option>
            <option value="Bảo ôn lạnh">Bảo ôn lạnh</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 w-12 text-center">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-brand-green focus:ring-brand-green"
                    checked={rows.length > 0 && selectedIds.length === rows.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="p-4 font-semibold w-16">Ảnh</th>
                <th className="p-4 font-semibold">Tên sản phẩm</th>
                <th className="p-4 font-semibold text-center">Đồng bộ ERP</th>
                <th className="p-4 font-semibold text-right">Giá / Danh mục</th>
                <th className="p-4 font-semibold text-center">Trạng thái SEO</th>
                <th className="p-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {rows.map((row: any) => {
                const p = row.product;
                const v = row.variant;
                const rowId = row.key;
                const isVariant = row.kind === 'variant';
                const hasSEO = p.meta_title && p.meta_description;
                const images = parseImages(isVariant && v?.image_url ? [v.image_url] : p.images);
                const displayName = isVariant ? (v.name || v.variant_name || v.sku || 'Biến thể') : p.name;
                const displaySku = isVariant ? (v.sku || '') : p.sku;
                const displayPrice = isVariant && v?.price ? Number(v.price) : p.price;
                const isSynced = displaySku && !String(displaySku).startsWith('SKU-');

                return (
                  <tr key={rowId} className={`hover:bg-slate-50/50 transition-colors ${selectedIds.includes(rowId) ? 'bg-brand-green/5' : ''} ${isVariant ? 'bg-amber-50/30' : ''}`}>
                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-brand-green focus:ring-brand-green"
                        checked={selectedIds.includes(rowId)}
                        onChange={() => handleSelectOne(rowId)}
                      />
                    </td>
                    <td className="p-4">
                      <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 overflow-hidden relative">
                        {images.length > 0 ? (
                          <Image
                            src={images[0]}
                            alt={displayName}
                            fill
                            className="object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = PLACEHOLDER;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">No img</div>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-800">
                      <div className="flex flex-col">
                        <Link href={`/admin/products/${p.id}/edit`} className="hover:text-brand-green transition-colors">
                          {displayName}
                        </Link>
                        {isVariant ? (
                          <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                            Biến thể
                          </span>
                        ) : null}
                        <div className="text-xs text-slate-500 font-normal mt-1 line-clamp-1">
                          {isVariant ? `${displaySku || '---'} • ${p.name}` : p.slug}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      {isSynced ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
                          <CheckCircle2 className="w-3 h-3" /> Đã đồng bộ
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                          <XCircle className="w-3 h-3" /> Đang chờ
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className={`font-semibold ${displayPrice ? 'text-brand-green' : 'text-amber-500'}`}>
                        {displayPrice ? Number(displayPrice).toLocaleString('vi-VN') + ' đ' : 'Chưa có giá'}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{p.category || '---'}</div>
                      {!isVariant && (
                        <div className="flex items-center justify-end gap-1 mt-1">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${p.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                            {p.isActive !== false ? 'Hoạt động' : 'Ẩn'}
                          </span>
                          {p.isFeatured && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-amber-100 text-amber-700">Nổi bật</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${hasSEO ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                        {hasSEO ? 'Tốt' : 'Thiếu Meta'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-0.5">
                        <Link href={isVariant ? `/admin/products/variants/${v.id}/edit` : `/admin/products/${p.id}/images`} className="text-green-600 hover:bg-green-50 p-2 rounded-lg transition-colors" title={isVariant ? 'Sửa biến thể' : 'Sửa hình ảnh'}>
                          <ImageIcon className="w-4 h-4" />
                        </Link>
                        <Link href={isVariant ? `/admin/products/variants/${v.id}/edit` : `/admin/products/${p.id}/edit`} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors" title={isVariant ? 'Sửa biến thể' : 'Sửa mô tả & SEO'}>
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(String(p.id), p.name)}
                          disabled={deletingId === String(p.id)}
                          className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-40">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-500">
                    Không tìm thấy sản phẩm nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
