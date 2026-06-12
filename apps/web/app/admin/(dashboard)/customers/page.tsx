"use client";

import { useState, useEffect, useCallback } from 'react';
import { Search, UserPlus, Building2, Loader2, X, Phone, Mail, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { getAdminCustomers, toggleCustomerActiveAction, createCustomerAction } from '../../../actions/auth';

interface Customer {
  id: number;
  email: string;
  phone?: string;
  fullName: string;
  companyName?: string;
  taxNumber?: string;
  totalOrders: number;
  totalSpent: number;
  isActive: boolean;
  createdAt: string;
}

interface Meta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function AddCustomerModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (c: Customer) => void }) {
  const [form, setForm] = useState({ email: '', phone: '', fullName: '', companyName: '', taxNumber: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await createCustomerAction(form);
      if (!res.success) throw new Error(res.error);
      onSuccess(res.customer);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-lg font-bold text-slate-800">Thêm Khách hàng mới</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5"/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">{error}</div>}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Tên khách hàng *</label>
            <input required value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm" placeholder="Nguyễn Văn A"/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email *</label>
              <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm" placeholder="email@..."/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Số điện thoại</label>
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm" placeholder="0909..."/>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Tên công ty</label>
            <input value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm" placeholder="Công ty TNHH..."/>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Mã số thuế</label>
            <input value={form.taxNumber} onChange={e => setForm({...form, taxNumber: e.target.value})}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm" placeholder="0123456789"/>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50">Hủy</button>
            <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold disabled:opacity-70 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <UserPlus className="w-4 h-4"/>}
              {loading ? 'Đang lưu...' : 'Thêm khách hàng'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [toggling, setToggling] = useState<number | null>(null);

  const loadCustomers = useCallback(async (page = 1, q?: string) => {
    setLoading(true);
    try {
      const res = await getAdminCustomers(page, 20, q);
      if (!res.success) throw new Error(res.error);
      setCustomers(res.customers ?? []);
      setMeta(res.meta ?? { total: 0, page: 1, limit: 20, totalPages: 1 });
    } catch (e) {
      console.error('Lỗi lấy danh sách khách hàng:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCustomers(1); }, [loadCustomers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadCustomers(1, searchTerm || undefined);
  };

  const handleToggle = async (id: number) => {
    setToggling(id);
    try {
      const res = await toggleCustomerActiveAction(id);
      if (!res.success) throw new Error(res.error);
      setCustomers(prev => prev.map(c =>
        c.id === id ? { ...c, isActive: !c.isActive } : c
      ));
    } catch (e) {
      console.error('Lỗi toggle trạng thái:', e);
    } finally {
      setToggling(null);
    }
  };

  return (
    <div>
      {showAdd && (
        <AddCustomerModal
          onClose={() => setShowAdd(false)}
          onSuccess={(c) => { setCustomers(prev => [c, ...prev]); setShowAdd(false); }}
        />
      )}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-heading tracking-tight leading-normal py-1">Quản lý Khách hàng</h1>
          <p className="text-sm text-slate-500 mt-1">
            {meta.total > 0 ? `${meta.total} khách hàng B2B` : 'Danh sách khách hàng B2B của Remak.'}
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors">
          <UserPlus className="w-4 h-4"/> Thêm khách hàng
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center bg-slate-50/50">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Tìm tên, email, công ty..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm w-80 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white shadow-sm"/>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Khách hàng</th>
                <th className="p-4 font-semibold">Công ty</th>
                <th className="p-4 font-semibold text-center">Đơn hàng</th>
                <th className="p-4 font-semibold text-right">Doanh số</th>
                <th className="p-4 font-semibold text-center">Trạng thái</th>
                <th className="p-4 font-semibold text-right">Ngày đăng ký</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {loading && (
                <tr><td colSpan={6} className="p-12 text-center text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2"/>Đang tải...
                </td></tr>
              )}
              {!loading && customers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                        {c.fullName?.charAt(0) || 'K'}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800">{c.fullName}</div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-xs text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3"/>{c.email}</span>
                          {c.phone && <span className="text-xs text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3"/>{c.phone}</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    {c.companyName
                      ? <div>
                          <div className="flex items-center gap-1 text-slate-700 font-medium text-xs"><Building2 className="w-3 h-3"/>{c.companyName}</div>
                          {c.taxNumber && <div className="text-xs text-slate-400 mt-0.5">MST: {c.taxNumber}</div>}
                        </div>
                      : <span className="text-slate-400 text-xs">—</span>
                    }
                  </td>
                  <td className="p-4 text-center">
                    <span className="font-semibold text-slate-800">{c.totalOrders}</span>
                  </td>
                  <td className="p-4 text-right font-medium text-slate-800">
                    {c.totalSpent > 0 ? `${c.totalSpent.toLocaleString('vi-VN')} ₫` : '—'}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleToggle(c.id)}
                      disabled={toggling === c.id}
                      title={c.isActive ? 'Nhấn để khoá tài khoản' : 'Nhấn để mở khoá'}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border transition-colors disabled:opacity-60 cursor-pointer hover:opacity-80"
                      style={c.isActive
                        ? { color: '#16a34a', background: '#f0fdf4', borderColor: '#bbf7d0' }
                        : { color: '#dc2626', background: '#fef2f2', borderColor: '#fecaca' }
                      }
                    >
                      {toggling === c.id
                        ? <Loader2 className="w-3 h-3 animate-spin"/>
                        : c.isActive
                          ? <CheckCircle className="w-3 h-3"/>
                          : <XCircle className="w-3 h-3"/>
                      }
                      {c.isActive ? 'Hoạt động' : 'Đã khoá'}
                    </button>
                  </td>
                  <td className="p-4 text-right text-slate-500">
                    {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                </tr>
              ))}
              {!loading && customers.length === 0 && (
                <tr><td colSpan={6} className="p-12 text-center text-slate-500">Không tìm thấy khách hàng nào.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {meta.totalPages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <span className="text-xs text-slate-500">
              Trang {meta.page}/{meta.totalPages} &mdash; {meta.total} khách hàng
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => loadCustomers(meta.page - 1, searchTerm || undefined)}
                disabled={meta.page <= 1 || loading}
                className="p-2 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600"/>
              </button>
              {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                const page = meta.totalPages <= 5
                  ? i + 1
                  : meta.page <= 3 ? i + 1
                  : meta.page >= meta.totalPages - 2 ? meta.totalPages - 4 + i
                  : meta.page - 2 + i;
                return (
                  <button
                    key={page}
                    onClick={() => loadCustomers(page, searchTerm || undefined)}
                    disabled={loading}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                      page === meta.page
                        ? 'bg-green-600 text-white border border-green-600'
                        : 'border border-slate-200 text-slate-600 hover:bg-white'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() => loadCustomers(meta.page + 1, searchTerm || undefined)}
                disabled={meta.page >= meta.totalPages || loading}
                className="p-2 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-slate-600"/>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
