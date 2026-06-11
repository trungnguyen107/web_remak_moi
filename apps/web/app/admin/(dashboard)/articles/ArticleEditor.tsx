'use client';

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Save, Eye, EyeOff, Globe, FileText,
  AlignLeft, Tag, Image as ImageIcon, Loader2, CheckCircle, XCircle,
} from 'lucide-react';
import Link from 'next/link';

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  status: string;
  metaTitle: string | null;
  metaDescription: string | null;
}

interface ArticleEditorProps {
  articleId: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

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
  const [status, setStatus] = useState('draft');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');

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
            Lưu nháp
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
            href={`/tin-tuc/${article.slug}`}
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
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Viết nội dung bài viết đầy đủ bằng tiếng Việt có dấu ở đây...&#10;&#10;Hỗ trợ HTML cơ bản: <b>đậm</b>, <i>nghiêng</i>, <p>đoạn văn</p>, <h2>tiêu đề</h2>..."
              rows={18}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-sm font-mono leading-relaxed focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all resize-y"
              style={{ minHeight: '350px' }}
            />
            <p className="text-xs text-slate-400 mt-2">
              {content.length.toLocaleString('vi-VN')} ký tự
            </p>
          </div>
        </div>

        {/* Sidebar - right 1/3 */}
        <div className="space-y-5">
          {/* Ảnh đại diện */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm mb-4">
              <ImageIcon className="w-4 h-4" /> Ảnh đại diện
            </div>
            <div>
              <input
                type="text"
                value={featuredImage}
                onChange={e => setFeaturedImage(e.target.value)}
                placeholder="https://example.com/anh.jpg"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
              />
              {featuredImage && (
                <div className="mt-3 rounded-lg overflow-hidden border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featuredImage}
                    alt="Preview"
                    className="w-full h-40 object-cover"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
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
