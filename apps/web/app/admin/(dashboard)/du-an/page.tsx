"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Search, X, Eye, EyeOff, Loader2, MapPin, Building2 } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const CATS = [
  { value: 'cach-am',             label: 'Cách Âm' },
  { value: 'cach-nhiet',          label: 'Cách Nhiệt' },
  { value: 'chong-tham',          label: 'Chống Thấm' },
  { value: 'vat-lieu-hoan-thien', label: 'Vật liệu hoàn thiện' },
];

const CAT_LABELS: Record<string, string> = Object.fromEntries(CATS.map(c => [c.value, c.label]));

function slugify(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

const EMPTY_FORM = {
  title: '', slug: '', excerpt: '', content: '', featuredImage: '',
  images: '', clientName: '', location: '', category: '', status: 'published',
  sortOrder: 0, completedAt: '',
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1, page: 1, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: '20' });
      if (q) qs.set('q', q);
      if (statusFilter) qs.set('status', statusFilter);
      const res = await fetch(`${API_BASE}/projects/admin/list?${qs}`, {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });
      if (res.ok) {
        const d = await res.json();
        setProjects(d.data);
        setMeta(d.meta);
      }
    } finally {
      setLoading(false);
    }
  }, [page, q, statusFilter]);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  }

  function openEdit(p: any) {
    setEditingId(p.id);
    setForm({
      title: p.title ?? '',
      slug: p.slug ?? '',
      excerpt: p.excerpt ?? '',
      content: p.content ?? '',
      featuredImage: p.featuredImage ?? '',
      images: Array.isArray(p.images) ? p.images.join(', ') : (p.images ?? ''),
      clientName: p.clientName ?? '',
      location: p.location ?? '',
      category: p.category ?? '',
      status: p.status ?? 'published',
      sortOrder: p.sortOrder ?? 0,
      completedAt: p.completedAt ? p.completedAt.split('T')[0] : '',
    });
    setShowModal(true);
  }

  async function handleSave() {
    setSaving(true);
    setMsg(null);
    try {
      const token = await getToken();
      const payload = {
        ...form,
        images: form.images ? JSON.stringify(form.images.split(',').map((s: string) => s.trim()).filter(Boolean)) : null,
        sortOrder: Number(form.sortOrder),
        completedAt: form.completedAt || null,
      };
      const url = editingId ? `${API_BASE}/projects/admin/${editingId}` : `${API_BASE}/projects/admin`;
      const res = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || 'Lỗi lưu'); }
      setMsg({ type: 'success', text: editingId ? 'Đã cập nhật dự án' : 'Đã tạo dự án mới' });
      setShowModal(false);
      load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const token = await getToken();
    await fetch(`${API_BASE}/projects/admin/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    setDeleteId(null);
    load();
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý Dự án</h1>
          <p className="text-slate-500 text-sm mt-1">{meta.total} dự án</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-brand-green text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-green-hover transition-colors">
          <Plus className="w-4 h-4" /> Thêm dự án
        </button>
      </div>

      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium flex items-center justify-between ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {msg.text}
          <button onClick={() => setMsg(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Tìm tên dự án, khách hàng..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-brand-green" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green bg-white">
          <option value="">Tất cả trạng thái</option>
          <option value="published">Đã xuất bản</option>
          <option value="draft">Nháp</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 w-16">Ảnh</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Tên dự án</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden md:table-cell">Khách hàng</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden lg:table-cell">Địa điểm</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden lg:table-cell">Danh mục</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Trạng thái</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 hidden xl:table-cell">Hoàn thành</th>
                <th className="px-4 py-3 w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></td></tr>
              ) : projects.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400">Chưa có dự án nào</td></tr>
              ) : projects.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="w-12 h-10 rounded-md overflow-hidden bg-slate-100">
                      {p.featuredImage ? <img src={p.featuredImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-300 text-lg">🏗️</div>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 line-clamp-1">{p.title}</p>
                    <p className="text-xs text-slate-400">{p.slug}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-slate-600 text-xs line-clamp-1">{p.clientName || '—'}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <p className="text-slate-600 text-xs line-clamp-1">{p.location || '—'}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {p.category ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">{CAT_LABELS[p.category] ?? p.category}</span>
                    ) : <span className="text-slate-400 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    {p.status === 'published'
                      ? <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600"><Eye className="w-3.5 h-3.5" /> Xuất bản</span>
                      : <span className="flex items-center gap-1 text-xs font-semibold text-slate-400"><EyeOff className="w-3.5 h-3.5" /> Nháp</span>}
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell text-xs text-slate-500">
                    {p.completedAt ? new Date(p.completedAt).toLocaleDateString('vi-VN') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-slate-400 hover:text-brand-green hover:bg-emerald-50 rounded-lg transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteId(p.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {meta.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
            <span>Trang {meta.page}/{meta.totalPages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:border-brand-green transition-colors">←</button>
              <button disabled={page >= meta.totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:border-brand-green transition-colors">→</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Xóa dự án?</h3>
            <p className="text-sm text-slate-500 mb-6">Hành động này không thể hoàn tác.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">Hủy</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700">Xóa</button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl my-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">{editingId ? 'Sửa dự án' : 'Thêm dự án mới'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {msg && showModal && (
                <div className={`px-4 py-3 rounded-lg text-sm font-medium ${msg.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>{msg.text}</div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tên dự án *</label>
                  <input value={form.title} onChange={e => { setForm(f => ({ ...f, title: e.target.value, slug: editingId ? f.slug : slugify(e.target.value) })); }}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green" placeholder="Nhập tên dự án" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Slug (URL)</label>
                  <input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-brand-green" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Khách hàng</label>
                  <input value={form.clientName} onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green" placeholder="Tên khách hàng / CĐT" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Địa điểm</label>
                  <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green" placeholder="VD: Hà Nội" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Danh mục</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-brand-green">
                    <option value="">-- Chọn danh mục --</option>
                    {CATS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Trạng thái</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-brand-green">
                    <option value="published">Xuất bản</option>
                    <option value="draft">Nháp</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Ngày hoàn thành</label>
                  <input type="date" value={form.completedAt} onChange={e => setForm(f => ({ ...f, completedAt: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Thứ tự</label>
                  <input type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Ảnh đại diện (URL)</label>
                  <input value={form.featuredImage} onChange={e => setForm(f => ({ ...f, featuredImage: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green" placeholder="https://..." />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Thư viện ảnh (URLs, phân cách bằng dấu phẩy)</label>
                  <textarea value={form.images} onChange={e => setForm(f => ({ ...f, images: e.target.value }))} rows={2}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green resize-none" placeholder="https://..., https://..." />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mô tả ngắn</label>
                  <textarea value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))} rows={2}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green resize-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nội dung (HTML)</label>
                  <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={6}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-brand-green resize-y" placeholder="<p>Nội dung...</p>" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">Hủy</button>
              <button onClick={handleSave} disabled={saving || !form.title || !form.slug}
                className="px-5 py-2.5 bg-brand-green text-white rounded-xl text-sm font-bold hover:bg-brand-green-hover disabled:opacity-50 flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingId ? 'Cập nhật' : 'Tạo dự án'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
