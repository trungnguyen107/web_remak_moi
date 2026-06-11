"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, X, Image as ImageIcon, AlertCircle, CheckCircle2 } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim().replace(/\s+/g, '-');
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    sku: '', name: '', slug: '', categoryId: '',
    price: '', originalPrice: '', description: '',
    shortDescription: '', metaTitle: '', metaDescription: '',
  });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const load = async () => {
      const token = await getToken();
      const headers = { Authorization: `Bearer ${token}` };

      const [catRes, productRes] = await Promise.all([
        fetch(`${API_BASE}/categories`, { headers }),
        fetch(`${API_BASE}/products/admin/detail/${id}`, { headers }),
      ]);

      if (catRes.ok) {
        const cats = await catRes.json();
        if (Array.isArray(cats)) setCategories(cats);
      }

      if (productRes.ok) {
        const p = await productRes.json();
        const imgs = Array.isArray(p.images)
          ? p.images
          : typeof p.images === 'string'
          ? JSON.parse(p.images || '[]')
          : [];
        setImages(imgs);
        setFormData({
          sku: p.sku || '',
          name: p.name || '',
          slug: p.slug || '',
          categoryId: String(p.categoryId || p.category_id || ''),
          price: String(p.price || ''),
          originalPrice: String(p.originalPrice || p.original_price || ''),
          description: p.description || '',
          shortDescription: p.shortDescription || p.short_description || '',
          metaTitle: p.metaTitle || p.meta_title || '',
          metaDescription: p.metaDescription || p.meta_description || '',
        });
      } else {
        setError('Không tìm thấy sản phẩm');
      }
      setLoading(false);
    };
    load();
  }, [id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const token = await getToken();
      const uploaded: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch(`${API_BASE}/upload/image`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        if (!res.ok) throw new Error('Upload thất bại');
        const { url } = await res.json();
        uploaded.push(url);
      }
      setImages(prev => [...prev, ...uploaded]);
    } catch (e: any) {
      setError('Lỗi upload ảnh: ' + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/products/admin/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          sku: formData.sku,
          name: formData.name,
          slug: formData.slug || slugify(formData.name),
          description: formData.description || '',
          shortDescription: formData.shortDescription || undefined,
          categoryId: formData.categoryId ? Number(formData.categoryId) : undefined,
          price: formData.price ? Number(formData.price) : undefined,
          originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
          images: images.length ? images : undefined,
          metaTitle: formData.metaTitle || undefined,
          metaDescription: formData.metaDescription || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || 'Lỗi lưu sản phẩm');
      setSuccess('Đã lưu thành công!');
      setTimeout(() => router.push('/admin/products'), 1000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
      </div>
    );
  }

  const seoTitleLength = formData.metaTitle.length;
  const seoDescLength = formData.metaDescription.length;

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto pb-10">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/products" className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Chỉnh sửa sản phẩm</h1>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">{formData.sku}</p>
          </div>
        </div>
        <button type="submit" disabled={saving}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors disabled:opacity-70 shadow-sm">
          <Save className="w-4 h-4"/>
          {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 text-red-600 text-sm p-4 rounded-lg border border-red-100">
          <AlertCircle className="w-4 h-4 flex-shrink-0"/>{error}
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center gap-2 bg-green-50 text-green-600 text-sm p-4 rounded-lg border border-green-100">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0"/>{success}
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Thông tin cơ bản</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tên sản phẩm *</label>
                <input type="text" required value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Mã SKU</label>
                  <input type="text" value={formData.sku}
                    onChange={e => setFormData({...formData, sku: e.target.value.toUpperCase()})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Đường dẫn (Slug)</label>
                  <input type="text" value={formData.slug}
                    onChange={e => setFormData({...formData, slug: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm text-slate-600"/>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Mô tả ngắn</label>
                <textarea rows={2} value={formData.shortDescription}
                  onChange={e => setFormData({...formData, shortDescription: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Mô tả chi tiết</label>
                <textarea rows={6} value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Tối ưu SEO</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-sm font-semibold text-slate-700">Thẻ Meta Title</label>
                  <span className={`text-xs ${seoTitleLength > 60 ? 'text-red-500 font-bold' : 'text-slate-500'}`}>{seoTitleLength} / 60</span>
                </div>
                <input type="text" value={formData.metaTitle}
                  onChange={e => setFormData({...formData, metaTitle: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-sm font-semibold text-slate-700">Meta Description</label>
                  <span className={`text-xs ${seoDescLength > 160 ? 'text-red-500 font-bold' : 'text-slate-500'}`}>{seoDescLength} / 160</span>
                </div>
                <textarea rows={3} value={formData.metaDescription}
                  onChange={e => setFormData({...formData, metaDescription: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Phân loại & Giá</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Giá bán (VNĐ)</label>
                <input type="number" min="0" value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Giá gốc (VNĐ)</label>
                <input type="number" min="0" value={formData.originalPrice}
                  onChange={e => setFormData({...formData, originalPrice: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Danh mục</label>
                <select value={formData.categoryId}
                  onChange={e => setFormData({...formData, categoryId: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none">
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-1">Hình ảnh sản phẩm</h2>
            <p className="text-xs text-slate-500 mb-4">{images.length} ảnh đã tải lên</p>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-3">
                {images.map((url, idx) => (
                  <div key={idx} className="relative group aspect-square">
                    <img src={url} alt="" className="w-full h-full object-cover rounded-lg border border-slate-200"/>
                    {idx === 0 && <span className="absolute top-1 left-1 bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">Chính</span>}
                    <button type="button" onClick={() => setImages(prev => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-3 h-3"/>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden"/>
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading}
              className="w-full border-2 border-dashed border-slate-300 hover:border-green-500 rounded-lg p-4 text-center transition-colors group disabled:opacity-50">
              {uploading
                ? <><div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"/><p className="text-sm text-slate-500">Đang tải lên...</p></>
                : <><ImageIcon className="w-8 h-8 text-slate-400 group-hover:text-green-500 mx-auto mb-2 transition-colors"/>
                   <p className="text-sm font-semibold text-slate-600 group-hover:text-green-600">Thêm ảnh</p></>
              }
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
