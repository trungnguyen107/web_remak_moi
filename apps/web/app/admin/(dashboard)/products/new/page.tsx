"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Upload, RefreshCw, X, Image as ImageIcon, AlertCircle, CheckCircle2 } from 'lucide-react';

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

export default function NewProductPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [formData, setFormData] = useState({
    sku: '', name: '', slug: '', erp_item_code: '',
    categoryId: '', price: '', originalPrice: '', description: '',
    shortDescription: '', metaTitle: '', metaDescription: '',
  });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [erpLoading, setErpLoading] = useState(false);
  const [erpMsg, setErpMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/categories`, {
      headers: { Authorization: `Bearer ` },
    }).then(r => r.json()).then(data => {
      if (Array.isArray(data)) setCategories(data);
    }).catch(() => {});

    getToken().then(token => {
      fetch(`${API_BASE}/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then(r => r.json()).then(data => {
        if (Array.isArray(data)) setCategories(data);
      }).catch(() => {});
    });
  }, []);

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: prev.slug || slugify(name),
      sku: prev.sku || slugify(name).replace(/-/g, '').toUpperCase().slice(0, 20),
    }));
  };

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

  const handleErpSync = async () => {
    if (!formData.erp_item_code.trim()) return;
    setErpLoading(true);
    setErpMsg(null);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/products/admin/erp-sync/${formData.erp_item_code}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.found) {
        setFormData(prev => ({
          ...prev,
          name: data.data.name || prev.name,
          slug: slugify(data.data.name || prev.name),
          categoryId: data.data.category || prev.categoryId,
          price: String(data.data.price || prev.price),
          description: data.data.description || prev.description,
        }));
        setErpMsg({ type: 'success', text: '✓ Đã điền thông tin từ ERP thành công!' });
      } else {
        setErpMsg({ type: 'error', text: data.message });
      }
    } catch {
      setErpMsg({ type: 'error', text: 'Không thể kết nối ERP' });
    } finally {
      setErpLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) { setError('Vui lòng nhập tên sản phẩm'); return; }
    if (!formData.sku) { setError('Vui lòng nhập mã SKU'); return; }
    if (!formData.categoryId) { setError('Vui lòng chọn danh mục'); return; }
    setSaving(true);
    setError('');
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/products/admin/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          sku: formData.sku,
          name: formData.name,
          slug: formData.slug || slugify(formData.name),
          description: formData.description || '',
          shortDescription: formData.shortDescription || undefined,
          categoryId: Number(formData.categoryId),
          price: formData.price ? Number(formData.price) : 0,
          originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
          images: images.length ? images : undefined,
          metaTitle: formData.metaTitle || undefined,
          metaDescription: formData.metaDescription || undefined,
          erp_item_code: formData.erp_item_code || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || 'Lỗi lưu sản phẩm');
      router.push('/admin/products');
      router.refresh();
    } catch (e: any) {
      setError(e.message);
      setSaving(false);
    }
  };

  const seoTitleLength = formData.metaTitle.length;
  const seoDescLength = formData.metaDescription.length;

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto pb-10">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/products" className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">Thêm sản phẩm mới</h1>
        </div>
        <button type="submit" disabled={saving}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors disabled:opacity-70 shadow-sm">
          <Save className="w-4 h-4"/>
          {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 text-red-600 text-sm p-4 rounded-lg border border-red-100">
          <AlertCircle className="w-4 h-4 flex-shrink-0"/>{error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          {/* Thông tin cơ bản */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Thông tin cơ bản</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tên sản phẩm *</label>
                <input type="text" required value={formData.name}
                  onChange={e => handleNameChange(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Mã SKU *</label>
                  <input type="text" required value={formData.sku} placeholder="Vd: RMKCA-001"
                    onChange={e => setFormData({...formData, sku: e.target.value.toUpperCase()})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Mã ERP (Item Code)</label>
                  <div className="flex gap-2">
                    <input type="text" value={formData.erp_item_code} placeholder="Vd: RMKCA-001"
                      onChange={e => setFormData({...formData, erp_item_code: e.target.value})}
                      className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm"/>
                    <button type="button" onClick={handleErpSync} disabled={erpLoading || !formData.erp_item_code}
                      className="flex items-center gap-1 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50">
                      <RefreshCw className={`w-3.5 h-3.5 ${erpLoading ? 'animate-spin' : ''}`}/>
                      ERP
                    </button>
                  </div>
                </div>
              </div>
              {erpMsg && (
                <div className={`flex items-center gap-2 text-sm p-2 rounded ${erpMsg.type === 'success' ? 'text-green-600 bg-green-50' : 'text-amber-600 bg-amber-50'}`}>
                  {erpMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4"/> : <AlertCircle className="w-4 h-4"/>}
                  {erpMsg.text}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Đường dẫn (Slug)</label>
                <input type="text" value={formData.slug}
                  onChange={e => setFormData({...formData, slug: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm text-slate-600"/>
                <p className="text-xs text-slate-400 mt-1">Tự động tạo từ tên sản phẩm</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Mô tả ngắn</label>
                <textarea rows={2} value={formData.shortDescription}
                  onChange={e => setFormData({...formData, shortDescription: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Mô tả chi tiết</label>
                <textarea rows={5} value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
            </div>
          </div>

          {/* SEO */}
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
          {/* Phân loại & Giá */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Phân loại & Giá</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Giá bán (VNĐ) *</label>
                <input type="number" min="0" value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Giá gốc (VNĐ)</label>
                <input type="number" min="0" value={formData.originalPrice}
                  onChange={e => setFormData({...formData, originalPrice: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                <p className="text-xs text-slate-400 mt-1">Để hiển thị % giảm giá</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Danh mục *</label>
                <select required value={formData.categoryId}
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

          {/* Hình ảnh Upload */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-1">Hình ảnh sản phẩm</h2>
            <p className="text-xs text-slate-500 mb-4">JPG, PNG, WEBP tối đa 10MB/ảnh</p>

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
                   <p className="text-sm font-semibold text-slate-600 group-hover:text-green-600">Chọn ảnh để tải lên</p></>
              }
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
