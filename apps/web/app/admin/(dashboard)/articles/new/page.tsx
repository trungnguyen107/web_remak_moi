"use client";

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Upload, Image as ImageIcon, X, AlertCircle } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim().replace(/\s+/g, '-');
}

export default function NewArticlePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '', slug: '', excerpt: '',
    content: '', categoryId: '',
    meta_title: '', meta_description: '',
    status: 'draft',
  });
  const [featuredImage, setFeaturedImage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleTitleChange = (title: string) => {
    setFormData(prev => ({ ...prev, title, slug: prev.slug || slugify(title) }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const token = await getToken();
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/upload/image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!res.ok) throw new Error('Upload thất bại');
      const { url } = await res.json();
      setFeaturedImage(url);
    } catch (e: any) {
      setError('Lỗi upload ảnh: ' + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent, status?: string) => {
    e.preventDefault();
    if (!formData.title) { setError('Vui lòng nhập tiêu đề bài viết'); return; }
    if (!formData.content) { setError('Vui lòng nhập nội dung bài viết'); return; }
    setSaving(true);
    setError('');
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/articles/admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: formData.title,
          slug: formData.slug,
          excerpt: formData.excerpt,
          content: formData.content,
          categoryId: formData.categoryId || null,
          featuredImage: featuredImage || null,
          metaTitle: formData.meta_title,
          metaDescription: formData.meta_description,
          status: status || formData.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi lưu bài viết');
      router.push('/admin/articles');
      router.refresh();
    } catch (e: any) {
      setError(e.message);
      setSaving(false);
    }
  };

  const seoTitleLength = formData.meta_title.length;
  const seoDescLength = formData.meta_description.length;

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto pb-10">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/articles" className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5"/>
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">Thêm bài viết mới</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={(e) => handleSubmit(e, 'draft')} disabled={saving}
            className="px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 disabled:opacity-70">
            Lưu nháp
          </button>
          <button type="button" onClick={(e) => handleSubmit(e, 'published')} disabled={saving}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors disabled:opacity-70 shadow-sm">
            <Save className="w-4 h-4"/>
            {saving ? 'Đang lưu...' : 'Xuất bản'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 text-red-600 text-sm p-4 rounded-lg border border-red-100">
          <AlertCircle className="w-4 h-4 flex-shrink-0"/>{error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          {/* Nội dung */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tiêu đề bài viết *</label>
                <input type="text" required value={formData.title}
                  onChange={e => handleTitleChange(e.target.value)}
                  placeholder="Nhập tiêu đề hấp dẫn..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-lg font-semibold"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Đường dẫn (Slug)</label>
                <input type="text" value={formData.slug}
                  onChange={e => setFormData({...formData, slug: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm text-slate-600"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Trích dẫn ngắn</label>
                <textarea rows={2} value={formData.excerpt}
                  onChange={e => setFormData({...formData, excerpt: e.target.value})}
                  placeholder="Tóm tắt nội dung bài viết..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nội dung bài viết *</label>
                <textarea required rows={16} value={formData.content}
                  onChange={e => setFormData({...formData, content: e.target.value})}
                  placeholder="Nhập nội dung bài viết (hỗ trợ HTML)..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm"/>
              </div>
            </div>
          </div>

          {/* SEO */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Tối ưu SEO</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-sm font-semibold text-slate-700">Meta Title</label>
                  <span className={`text-xs ${seoTitleLength > 60 ? 'text-red-500 font-bold' : 'text-slate-500'}`}>{seoTitleLength} / 60</span>
                </div>
                <input type="text" value={formData.meta_title}
                  onChange={e => setFormData({...formData, meta_title: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-sm font-semibold text-slate-700">Meta Description</label>
                  <span className={`text-xs ${seoDescLength > 160 ? 'text-red-500 font-bold' : 'text-slate-500'}`}>{seoDescLength} / 160</span>
                </div>
                <textarea rows={3} value={formData.meta_description}
                  onChange={e => setFormData({...formData, meta_description: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Cài đặt xuất bản */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Xuất bản</h2>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Trạng thái</label>
              <select value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none">
                <option value="draft">Bản nháp</option>
                <option value="published">Xuất bản ngay</option>
              </select>
            </div>
          </div>

          {/* Danh mục */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Danh mục</h2>
            <select value={formData.categoryId}
              onChange={e => setFormData({...formData, categoryId: e.target.value})}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none">
              <option value="">-- Chọn danh mục --</option>
              <option value="1">Kiến thức cách âm</option>
              <option value="2">Kiến thức cách nhiệt</option>
              <option value="3">Tin tức ngành</option>
              <option value="4">Hướng dẫn thi công</option>
            </select>
          </div>

          {/* Ảnh đại diện */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-1">Ảnh đại diện</h2>
            <p className="text-xs text-slate-500 mb-3">Tự động nén sang .webp</p>
            {featuredImage && (
              <div className="relative mb-3 group">
                <img src={featuredImage} alt="" className="w-full h-40 object-cover rounded-lg border border-slate-200"/>
                <button type="button" onClick={() => setFeaturedImage('')}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="w-3.5 h-3.5"/>
                </button>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden"/>
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading}
              className="w-full border-2 border-dashed border-slate-300 hover:border-green-500 rounded-lg p-4 text-center transition-colors disabled:opacity-50">
              {uploading
                ? <><div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-1"/><p className="text-xs text-slate-500">Đang upload...</p></>
                : <><ImageIcon className="w-7 h-7 text-slate-400 mx-auto mb-1"/><p className="text-xs text-slate-500">{featuredImage ? 'Đổi ảnh khác' : 'Chọn ảnh đại diện'}</p></>
              }
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
