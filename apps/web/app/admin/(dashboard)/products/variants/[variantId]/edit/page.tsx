"use client";

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

export default function EditVariantPage() {
  const router = useRouter();
  const params = useParams();
  const variantId = params.variantId as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [variant, setVariant] = useState<any>(null);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    price: '',
    stockQuantity: '',
    imageUrl: '',
    isActive: true as boolean,
    attributesText: '{}',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken();
        const res = await fetch(`${API_BASE}/products/admin/variant/${variantId}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Không tìm thấy biến thể');
        setVariant(data);
        setForm({
          name: data.name || '',
          sku: data.sku || '',
          price: data.price !== null && data.price !== undefined ? String(data.price) : '',
          stockQuantity: String(data.stockQuantity ?? 0),
          imageUrl: data.imageUrl || '',
          isActive: data.isActive !== false,
          attributesText: data.attributes ? JSON.stringify(data.attributes, null, 2) : '{}',
        });
      } catch (e: any) {
        setError(e.message || 'Không thể tải biến thể');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [variantId]);

  const parentProduct = useMemo(() => variant?.product ?? null, [variant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const token = await getToken();
      let attributes: any = {};
      try {
        attributes = form.attributesText.trim() ? JSON.parse(form.attributesText) : {};
      } catch {
        throw new Error('JSON thuộc tính không hợp lệ');
      }

      const res = await fetch(`${API_BASE}/products/admin/variant/${variantId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          sku: form.sku,
          price: form.price ? Number(form.price) : null,
          stockQuantity: form.stockQuantity ? Number(form.stockQuantity) : 0,
          imageUrl: form.imageUrl,
          isActive: form.isActive,
          attributes,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lưu biến thể thất bại');
      router.push('/admin/products');
    } catch (e: any) {
      setError(e.message || 'Lưu biến thể thất bại');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-slate-500">Đang tải biến thể...</div>;
  }

  if (!variant) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error || 'Không tìm thấy biến thể'}
        </div>
        <div className="mt-4">
          <Link href="/admin/products" className="text-brand-green hover:underline">Quay lại danh sách</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/products" className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Sửa biến thể</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {parentProduct?.name || 'Sản phẩm cha'} • ID #{variant.id}
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors disabled:opacity-70 shadow-sm"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Đang lưu...' : 'Lưu biến thể'}
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 text-red-600 text-sm p-4 rounded-lg border border-red-100">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <label className="block">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Tên biến thể</span>
          <input value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
        </label>
        <label className="block">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">SKU</span>
          <input value={form.sku} onChange={e => setForm(prev => ({ ...prev, sku: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 font-mono" />
        </label>
        <label className="block">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Giá</span>
          <input type="number" value={form.price} onChange={e => setForm(prev => ({ ...prev, price: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
        </label>
        <label className="block">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Tồn kho</span>
          <input type="number" value={form.stockQuantity} onChange={e => setForm(prev => ({ ...prev, stockQuantity: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
        </label>
        <label className="block md:col-span-2">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Ảnh biến thể</span>
          <input value={form.imageUrl} onChange={e => setForm(prev => ({ ...prev, imageUrl: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2" placeholder="https://..." />
        </label>
        <label className="block md:col-span-2">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Thuộc tính JSON</span>
          <textarea rows={8} value={form.attributesText} onChange={e => setForm(prev => ({ ...prev, attributesText: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 font-mono text-sm" />
        </label>
        <label className="flex items-center gap-2 md:col-span-2">
          <input type="checkbox" checked={form.isActive} onChange={e => setForm(prev => ({ ...prev, isActive: e.target.checked }))} />
          <span className="text-sm text-slate-700">Kích hoạt biến thể</span>
        </label>
      </div>
    </form>
  );
}
