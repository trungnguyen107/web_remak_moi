'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Search, Eye, Filter, Plus, Edit, Trash2,
  CheckCircle2, XCircle, Loader2, RefreshCw, LayoutTemplate
} from 'lucide-react';

interface PageItem {
  id: number;
  title: string;
  slug: string;
  status: string;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string | null;
  users?: {
    full_name: string;
  } | null;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

export default function AdminPagesList() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/pages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setPages(data ?? []);
    } catch {
      setPages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Xóa trang tĩnh:\n"${title}"\n\nBạn có chắc không?`)) return;
    setDeletingId(id);
    try {
      const token = await getToken();
      await fetch(`${API_BASE}/pages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchPages();
    } catch {
      alert('Xóa thất bại!');
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = pages.filter(p =>
    !searchTerm ||
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const hasSeo = (p: PageItem) => !!(p.meta_title && p.meta_description);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Quản lý Trang (Pages)</h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý các trang tĩnh như Chính sách, Giới thiệu, Liên hệ... bằng giao diện Live Builder (Puck).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchPages}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Tải lại"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" />
          </button>
          <Link
            href="/admin/pages/new"
            className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Tạo trang tĩnh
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
              placeholder="Tìm tiêu đề, đường dẫn..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm w-72 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 bg-white shadow-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Tiêu đề / Đường dẫn</th>
                <th className="p-4 font-semibold">Tác giả</th>
                <th className="p-4 font-semibold text-center">Trạng thái</th>
                <th className="p-4 font-semibold text-center">Live Builder</th>
                <th className="p-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Đang tải...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-400">
                    Chưa có trang nào.{' '}
                    <Link href="/admin/pages/new" className="text-amber-600 underline">
                      Tạo trang đầu tiên →
                    </Link>
                  </td>
                </tr>
              )}
              {!loading && filtered.map(page => (
                <tr key={page.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="p-4">
                    <Link
                      href={`/admin/pages/${page.id}/edit`}
                      className="font-bold text-slate-800 hover:text-amber-600 transition-colors block"
                    >
                      {page.title}
                    </Link>
                    <span className="text-xs text-slate-500 font-mono mt-1 block">/{page.slug}</span>
                  </td>
                  <td className="p-4 text-slate-600">
                    {page.users?.full_name || 'Admin'}
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      page.status === 'published'
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}>
                      {page.status === 'published' ? 'Đã xuất bản' : 'Bản nháp'}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <a
                      href={page.slug === 'home' ? '/?edit=true' : `/${page.slug}?edit=true`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
                    >
                      <LayoutTemplate className="w-3.5 h-3.5" /> Edit with Live Builder
                    </a>
                  </td>
                  <td className="p-4 text-right">
                    <Link
                      href={`/admin/pages/${page.id}/edit`}
                      className="inline-flex text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors mr-1"
                      title="Chỉnh sửa thông tin SEO"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(page.id, page.title)}
                      disabled={deletingId === page.id}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-40"
                      title="Xóa trang"
                    >
                      {deletingId === page.id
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
      </div>
    </div>
  );
}
