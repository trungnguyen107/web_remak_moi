'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Search, Eye, Filter, Plus, Edit, Trash2,
  CheckCircle2, XCircle, Loader2, RefreshCw,
} from 'lucide-react';
import Image from 'next/image';

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImage: string | null;
  category: { id: number; name: string; slug: string } | null;
  author: { id: number; fullName: string } | null;
  status: string;
  viewCount: number;
  metaTitle: string | null;
  metaDescription: string | null;
  publishedAt: string | null;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const limit = 15;

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(statusFilter && { status: statusFilter }),
      });
      const res = await fetch(`${API_BASE}/articles/admin/list?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setArticles(data.data ?? []);
      setTotal(data.meta?.total ?? 0);
    } catch {
      // Nếu API chưa có dữ liệu, hiển thị empty state
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Xóa bài viết:\n"${title}"\n\nBạn có chắc không?`)) return;
    setDeletingId(id);
    try {
      const token = await getToken();
      await fetch(`${API_BASE}/articles/admin/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchArticles();
    } catch {
      alert('Xóa thất bại!');
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = articles.filter(a =>
    !searchTerm ||
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (a.author?.fullName ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(total / limit);
  const hasSeo = (a: Article) => !!(a.metaTitle && a.metaDescription);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Quản lý Bài viết & Tin tức</h1>
          <p className="text-sm text-slate-500 mt-1">
            Viết bài SEO, cập nhật tin tức — tiếng Việt có dấu đầy đủ.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchArticles}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Tải lại"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" />
          </button>
          <Link
            href="/admin/articles/new"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Viết bài mới
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Filter bar */}
        <div className="p-5 border-b border-slate-100 flex flex-wrap gap-4 justify-between items-center bg-slate-50/50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tiêu đề, tác giả..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm w-72 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              className="border border-slate-200 rounded-lg text-sm px-4 py-2.5 bg-white focus:outline-none focus:border-green-500 font-medium text-slate-700 shadow-sm"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="published">Đã xuất bản</option>
              <option value="draft">Bản nháp</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold w-16">Ảnh</th>
                <th className="p-4 font-semibold">Bài viết</th>
                <th className="p-4 font-semibold text-center">SEO</th>
                <th className="p-4 font-semibold text-center">Trạng thái</th>
                <th className="p-4 font-semibold text-right">Lượt xem</th>
                <th className="p-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Đang tải...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    Không có bài viết nào.{' '}
                    <Link href="/admin/articles/new" className="text-green-600 underline">
                      Tạo bài đầu tiên →
                    </Link>
                  </td>
                </tr>
              )}
              {!loading && filtered.map(article => (
                <tr key={article.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="p-4">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden relative shadow-sm">
                      {article.featuredImage ? (
                        <Image
                          src={article.featuredImage}
                          alt={article.title}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300 text-lg">📄</div>
                      )}
                    </div>
                  </td>
                  <td className="p-4 max-w-xs">
                    <Link
                      href={`/admin/articles/${article.id}`}
                      className="font-bold text-slate-800 hover:text-green-600 transition-colors line-clamp-1 block"
                    >
                      {article.title}
                    </Link>
                    {article.category && (
                      <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full mt-1 inline-block">
                        {article.category.name}
                      </span>
                    )}
                    {article.author && (
                      <div className="text-xs text-slate-400 mt-0.5">{article.author.fullName}</div>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    {hasSeo(article) ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-200">
                        <CheckCircle2 className="w-3 h-3" /> Đạt chuẩn
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200">
                        <XCircle className="w-3 h-3" /> Thiếu Meta
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      article.status === 'published'
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}>
                      {article.status === 'published' ? 'Đã xuất bản' : 'Bản nháp'}
                    </span>
                  </td>
                  <td className="p-4 text-right text-slate-600 font-medium">
                    <span className="flex items-center justify-end gap-1">
                      <Eye className="w-3 h-3" /> {(article.viewCount ?? 0).toLocaleString('vi-VN')}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Link
                      href={`/admin/articles/${article.id}`}
                      className="inline-flex text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors mr-1"
                      title="Chỉnh sửa"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(article.id, article.title)}
                      disabled={deletingId === article.id}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-40"
                      title="Xóa bài viết"
                    >
                      {deletingId === article.id
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <Trash2 className="w-4 h-4" />
                      }
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-sm text-slate-500">
          <div>
            Tổng: <span className="font-semibold text-slate-700">{total}</span> bài viết
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 border border-slate-200 bg-white rounded hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Trước
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
              Math.max(0, page - 3),
              Math.min(totalPages, page + 2)
            ).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-1 border rounded font-medium transition-colors ${
                  p === page
                    ? 'border-green-500 bg-green-500 text-white'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 border border-slate-200 bg-white rounded hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Tiếp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
