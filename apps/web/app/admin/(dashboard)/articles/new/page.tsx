"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Image as ImageIcon, X, AlertCircle, Loader2 } from 'lucide-react';
import RichTextEditor from '../../../../components/admin/RichTextEditor';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? '/api' : 'http://localhost:4000/api');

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

type Category = { id: number; name: string; slug: string };

export default function NewArticlePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    title: '', slug: '', excerpt: '',
    content: '', categoryId: '',
    meta_title: '', meta_description: '',
    status: 'draft',
  });
  const [featuredImage, setFeaturedImage] = useState('');
  const [albumImages, setAlbumImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadingAlbum, setUploadingAlbum] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/articles/categories`)
      .then(r => r.ok ? r.json() : [])
      .then(data => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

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
      alert('Upload ảnh đại diện thất bại: ' + e.message);
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleAlbumImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingAlbum(true);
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
      setAlbumImages(prev => [...prev, ...uploaded]);
    } catch (e: any) {
      setError('Lỗi upload ảnh thư viện: ' + e.message);
    } finally {
      setUploadingAlbum(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleDeleteAlbumImage = (idx: number) => {
    setAlbumImages(prev => prev.filter((_, i) => i !== idx));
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
          categoryId: formData.categoryId ? Number(formData.categoryId) : null,
          featuredImage: featuredImage || null,
          images: albumImages.length > 0 ? albumImages : null,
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
                <RichTextEditor
                  value={formData.content}
                  onChange={content => setFormData({...formData, content})}
                  placeholder="Nhập nội dung bài viết đầy đủ (hỗ trợ định dạng)..."
                />
              </div>
            </div>
          </div>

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

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Danh mục</h2>
            <select value={formData.categoryId}
              onChange={e => setFormData({...formData, categoryId: e.target.value})}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none">
              <option value="">-- Không có danh mục --</option>
              {categories.length === 0 ? (
                <option disabled>Chưa có danh mục nào</option>
              ) : (
                categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))
              )}
            </select>
            {categories.length === 0 && (
              <p className="text-xs text-amber-600 mt-2">
                Chưa có danh mục. Bài viết sẽ được tạo không có danh mục.
              </p>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-800">Ảnh đại diện</h2>
              <span className="text-[10px] text-slate-400 font-medium">Tự động nén .webp</span>
            </div>

            <div className="flex flex-col items-center">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="relative w-full aspect-[4/3] rounded-xl border border-slate-200/80 bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden group shadow-sm hover:border-green-500 transition-all duration-300"
              >
                {uploading ? (
                  <div className="flex flex-col items-center justify-center p-6 text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin text-green-500 mb-2" />
                    <span className="text-xs font-semibold">Đang upload...</span>
                  </div>
                ) : featuredImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={featuredImage} 
                      alt="Ảnh đại diện" 
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform" 
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-xs font-semibold bg-green-600 px-3 py-1.5 rounded-lg shadow-md">Đổi ảnh</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-slate-400">
                    <ImageIcon className="w-8 h-8 mb-2" />
                    <span className="text-xs font-semibold">Chọn ảnh đại diện</span>
                  </div>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              
              <p className="text-xs text-slate-500 mt-3 text-center">Nhấn vào ảnh để sửa hoặc cập nhật</p>
              
              {featuredImage && (
                <button 
                  type="button" 
                  onClick={() => setFeaturedImage('')}
                  className="text-xs text-red-500 hover:text-red-700 underline font-bold mt-2 transition-colors"
                >
                  Xóa ảnh đại diện
                </button>
              )}
            </div>
          </div>

          {/* Box 2: Album hình ảnh bài viết (Gallery) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-800">Album hình ảnh bài viết</h2>
            </div>

            <div className="space-y-4">
              {albumImages.length > 0 ? (
                <div className="grid grid-cols-3 gap-3">
                  {albumImages.map((url, idx) => (
                    <div key={idx} className="relative group aspect-square rounded-lg border border-slate-200/80 bg-slate-50/50 overflow-hidden shadow-sm hover:border-red-400 transition-all duration-300">
                      <img src={url} alt="" className="w-full h-full object-cover p-1" />
                      <button 
                        type="button" 
                        onClick={() => handleDeleteAlbumImage(idx)}
                        className="absolute top-1.5 right-1.5 bg-red-500/90 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-md"
                        title="Xóa ảnh"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <button 
                        type="button" 
                        onClick={() => { navigator.clipboard.writeText(url); alert('Đã copy link ảnh!'); }}
                        className="absolute bottom-1.5 right-1.5 bg-blue-500/90 text-white px-2 py-1 text-[9px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-blue-600 shadow-md"
                        title="Copy link để chèn vào bài viết"
                      >
                        COPY LINK
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-slate-400 text-xs italic">
                  Tải lên hình ảnh để lấy link chèn vào bài viết.
                </div>
              )}

              <input type="file" id="albumImages" multiple accept="image/*" onChange={handleAlbumImagesUpload} className="hidden" />
              
              <button
                type="button"
                onClick={() => document.getElementById('albumImages')?.click()}
                disabled={uploadingAlbum}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <span className="text-base">🖼️</span>
                {uploadingAlbum ? 'Đang tải lên...' : 'Thêm ảnh vào thư viện bài viết'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
