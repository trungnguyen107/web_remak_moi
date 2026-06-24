'use client';

import { useState, useEffect, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Save, Eye, EyeOff, Globe, FileText,
  AlignLeft, Tag, Image as ImageIcon, Loader2, CheckCircle, XCircle,
} from 'lucide-react';
import Link from 'next/link';
import RichTextEditor from '../../../components/admin/RichTextEditor';

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  images?: string[];
  status: string;
  metaTitle: string | null;
  metaDescription: string | null;
}

interface ArticleEditorProps {
  articleId: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? '/api' : 'http://localhost:4000/api');

async function fetchAdminToken(): Promise<string | null> {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return null;
  const data = await res.json();
  return data.token ?? null;
}

export default function ArticleEditor({ articleId }: ArticleEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Form fields
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [albumImages, setAlbumImages] = useState<string[]>([]);
  const [status, setStatus] = useState('draft');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const albumImagesInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingAlbum, setUploadingAlbum] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const token = await fetchAdminToken();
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
    } catch (err: any) {
      alert('Lỗi upload ảnh: ' + err.message);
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
      const token = await fetchAdminToken();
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
      alert('Lỗi upload ảnh thư viện: ' + e.message);
    } finally {
      setUploadingAlbum(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleDeleteAlbumImage = (idx: number) => {
    setAlbumImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDeleteImage = () => {
    setFeaturedImage('');
  };

  useEffect(() => {
    const load = async () => {
      try {
        const token = await fetchAdminToken();
        const res = await fetch(`${API_BASE}/articles/admin/${articleId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Không thể tải bài viết');
        const data = await res.json();
        setArticle(data);
        setTitle(data.title ?? '');
        setSlug(data.slug ?? '');
        setExcerpt(data.excerpt ?? '');
        setContent(data.content ?? '');
        setFeaturedImage(data.featuredImage ?? '');
        if (data.images && Array.isArray(data.images)) {
          setAlbumImages(data.images);
        }
        setStatus(data.status ?? 'draft');
        setMetaTitle(data.metaTitle ?? '');
        setMetaDescription(data.metaDescription ?? '');
      } catch (e: any) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [articleId]);

  const handleSave = async (newStatus?: string) => {
    setSaveStatus('saving');
    try {
      const token = await fetchAdminToken();
      const res = await fetch(`${API_BASE}/articles/admin/${articleId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          slug,
          excerpt: excerpt || null,
          content,
          featuredImage: featuredImage || null,
          images: albumImages.length > 0 ? albumImages : null,
          status: newStatus ?? status,
          metaTitle: metaTitle || null,
          metaDescription: metaDescription || null,
        }),
      });
      if (!res.ok) throw new Error('Lưu thất bại');
      setSaveStatus('saved');
      if (newStatus) setStatus(newStatus);
      setTimeout(() => setSaveStatus('idle'), 2500);
    } catch {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-brand-green" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="text-center py-20 text-red-500">
        Không tìm thấy bài viết. <Link href="/admin/articles" className="underline">Quay lại</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/articles" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Chỉnh sửa bài viết</h1>
            <p className="text-sm text-slate-400">ID: {articleId}</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
              <CheckCircle className="w-4 h-4" /> Đã lưu
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="flex items-center gap-1 text-red-500 text-sm font-medium">
              <XCircle className="w-4 h-4" /> Lỗi lưu
            </span>
          )}

          {status !== 'published' && (
            <button
              onClick={() => handleSave('published')}
              disabled={saveStatus === 'saving'}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-60"
            >
              <Globe className="w-4 h-4" />
              Xuất bản
            </button>
          )}
          {status === 'published' && (
            <button
              onClick={() => handleSave('draft')}
              disabled={saveStatus === 'saving'}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-60"
            >
              <EyeOff className="w-4 h-4" />
              Ẩn bài
            </button>
          )}
          <button
            onClick={() => handleSave()}
            disabled={saveStatus === 'saving'}
            className="flex items-center gap-2 px-5 py-2 bg-slate-900 hover:bg-slate-700 text-white rounded-lg font-semibold text-sm transition-colors disabled:opacity-60"
          >
            {saveStatus === 'saving' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {status === 'published' ? 'Lưu thay đổi' : 'Lưu nháp'}
          </button>
        </div>
      </div>

      {/* Status badge */}
      <div className="flex items-center gap-2">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          status === 'published'
            ? 'bg-green-100 text-green-700'
            : 'bg-amber-100 text-amber-700'
        }`}>
          {status === 'published' ? '● Đã xuất bản' : '● Bản nháp'}
        </span>
        {article.slug && (
          <a
            href={`/bai-viet/${article.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-blue-500 hover:underline"
          >
            <Eye className="w-3 h-3" /> Xem trước
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content - left 2/3 */}
        <div className="lg:col-span-2 space-y-5">
          {/* Tiêu đề */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm">
              <FileText className="w-4 h-4" /> Nội dung chính
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tiêu đề <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Nhập tiêu đề bài viết tiếng Việt..."
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-lg font-medium focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Slug (URL)</label>
              <input
                type="text"
                value={slug}
                onChange={e => setSlug(e.target.value)}
                placeholder="tieu-de-bai-viet"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                <AlignLeft className="w-4 h-4 inline mr-1" /> Tóm tắt
              </label>
              <textarea
                value={excerpt}
                onChange={e => setExcerpt(e.target.value)}
                placeholder="Mô tả ngắn về bài viết (hiển thị trong danh sách)..."
                rows={3}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all resize-none"
              />
            </div>
          </div>

          {/* Nội dung */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Nội dung bài viết <span className="text-red-500">*</span>
            </label>
            <RichTextEditor
              value={content}
              onChange={setContent}
              placeholder="Viết nội dung bài viết đầy đủ bằng tiếng Việt..."
            />
            <p className="text-xs text-slate-400 mt-2">
              {content.length.toLocaleString('vi-VN')} ký tự
            </p>
          </div>
        </div>

        {/* Sidebar - right 1/3 */}
        <div className="space-y-5">
          {/* Ảnh đại diện */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm">
                <ImageIcon className="w-4 h-4" /> Ảnh đại diện
              </div>
              <span className="text-[10px] text-slate-400 font-medium">Tự động nén .webp</span>
            </div>

            <div className="flex flex-col items-center">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="relative w-full max-w-[240px] aspect-[4/3] rounded-xl border border-slate-200/80 bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden group shadow-sm hover:border-green-500 transition-all duration-300"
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
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
              
              <p className="text-xs text-slate-500 mt-3 text-center">Nhấn vào ảnh để sửa hoặc cập nhật</p>
              
              {featuredImage && (
                <button 
                  type="button" 
                  onClick={handleDeleteImage}
                  className="text-xs text-red-500 hover:text-red-700 underline font-bold mt-2 transition-colors"
                >
                  Xóa ảnh đại diện
                </button>
              )}
            </div>
          </div>

          {/* Album hình ảnh bài viết (Gallery) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm">
                <ImageIcon className="w-4 h-4" /> Album bài viết
              </div>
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
                        <XCircle className="w-3 h-3" />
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

              <input type="file" ref={albumImagesInputRef} multiple accept="image/*" onChange={handleAlbumImagesUpload} className="hidden" />
              
              <button
                type="button"
                onClick={() => albumImagesInputRef.current?.click()}
                disabled={uploadingAlbum}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <span className="text-base">🖼️</span>
                {uploadingAlbum ? 'Đang tải lên...' : 'Thêm ảnh vào thư viện bài viết'}
              </button>
            </div>
          </div>

          {/* SEO */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm mb-4">
              <Tag className="w-4 h-4" /> SEO
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Meta Title</label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={e => setMetaTitle(e.target.value)}
                  placeholder="Tiêu đề SEO..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
                />
                <p className="text-xs text-slate-400 mt-1">{metaTitle.length}/60 ký tự</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Meta Description</label>
                <textarea
                  value={metaDescription}
                  onChange={e => setMetaDescription(e.target.value)}
                  placeholder="Mô tả SEO..."
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all resize-none"
                />
                <p className="text-xs text-slate-400 mt-1">{metaDescription.length}/160 ký tự</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
