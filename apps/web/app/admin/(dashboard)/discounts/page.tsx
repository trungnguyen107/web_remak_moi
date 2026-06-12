'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Loader2, X, Search, Tag, ToggleLeft, ToggleRight } from 'lucide-react';
import { getDiscounts, createDiscountAction, updateDiscountAction, deleteDiscountAction } from '../../../actions/admin';

interface Discount {
  id: number; code: string; description?: string;
  discountType: string; discountValue?: number; discountPercent?: number;
  minOrderValue?: number; maxDiscountAmount?: number;
  usageLimit?: number; usedCount: number;
  validFrom?: string; validUntil?: string;
  isActive: boolean; createdAt: string;
}

const emptyForm = {
  code: '', description: '', discountType: 'percent',
  discountValue: '', discountPercent: '',
  minOrderValue: '', maxDiscountAmount: '', usageLimit: '',
  validFrom: '', validUntil: '', isActive: true,
};

function DiscountModal({ initial, onClose, onSave, loading, error }: any) {
  const [form, setForm] = useState({ ...emptyForm, ...initial });
  const set = (k: string) => (e: React.ChangeEvent<any>) =>
    setForm((p: any) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="font-bold text-slate-800">{initial.id ? 'Sửa mã giảm giá' : 'Tạo mã giảm giá'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5"/></button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Mã code *</label>
              <input required value={form.code} onChange={set('code')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500 uppercase"
                placeholder="SALE10"/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Loại giảm giá</label>
              <select value={form.discountType} onChange={set('discountType')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500">
                <option value="percent">Phần trăm (%)</option>
                <option value="fixed">Số tiền cố định (₫)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Mô tả</label>
            <input value={form.description} onChange={set('description')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500"
              placeholder="Giảm 10% cho đơn từ 5 triệu"/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {form.discountType === 'percent' ? (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">% Giảm</label>
                <input type="number" min="0" max="100" value={form.discountPercent} onChange={set('discountPercent')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500" placeholder="10"/>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Số tiền giảm (₫)</label>
                <input type="number" min="0" value={form.discountValue} onChange={set('discountValue')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500" placeholder="100000"/>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Giảm tối đa (₫)</label>
              <input type="number" min="0" value={form.maxDiscountAmount} onChange={set('maxDiscountAmount')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500" placeholder="500000"/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Đơn tối thiểu (₫)</label>
              <input type="number" min="0" value={form.minOrderValue} onChange={set('minOrderValue')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500" placeholder="1000000"/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Giới hạn dùng</label>
              <input type="number" min="0" value={form.usageLimit} onChange={set('usageLimit')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500" placeholder="100"/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Từ ngày</label>
              <input type="date" value={form.validFrom?.slice(0, 10) || ''} onChange={set('validFrom')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500"/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Đến ngày</label>
              <input type="date" value={form.validUntil?.slice(0, 10) || ''} onChange={set('validUntil')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500"/>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={set('isActive')} className="w-4 h-4 accent-green-600"/>
            <span className="text-sm font-semibold text-slate-700">Kích hoạt mã</span>
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50">Hủy</button>
            <button type="submit" disabled={loading}
              className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold disabled:opacity-70 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin"/>}
              {loading ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ open: boolean; data: any } | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);

  const load = useCallback(async (page = 1, q = search) => {
    setLoading(true);
    const res = await getDiscounts(page, q || undefined);
    if (res.success) { setDiscounts(res.discounts); setMeta(res.meta); }
    setLoading(false);
  }, [search]);

  useEffect(() => { load(1); }, [load]);

  const openCreate = () => { setModalError(''); setModal({ open: true, data: {} }); };
  const openEdit = (d: Discount) => { setModalError(''); setModal({ open: true, data: d }); };

  const handleSave = async (form: any) => {
    setModalLoading(true); setModalError('');
    const payload = {
      code: form.code, description: form.description || undefined,
      discountType: form.discountType,
      discountPercent: form.discountType === 'percent' && form.discountPercent ? Number(form.discountPercent) : undefined,
      discountValue: form.discountType === 'fixed' && form.discountValue ? Number(form.discountValue) : undefined,
      minOrderValue: form.minOrderValue ? Number(form.minOrderValue) : undefined,
      maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : undefined,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
      validFrom: form.validFrom || undefined,
      validUntil: form.validUntil || undefined,
      isActive: form.isActive,
    };
    const res = form.id ? await updateDiscountAction(form.id, payload) : await createDiscountAction(payload);
    setModalLoading(false);
    if (!res.success) { setModalError(res.error || 'Lỗi'); return; }
    setModal(null);
    load(1);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xóa mã giảm giá này?')) return;
    setDeleting(id);
    await deleteDiscountAction(id);
    setDeleting(null);
    setDiscounts(prev => prev.filter(d => d.id !== id));
    setMeta(prev => ({ ...prev, total: prev.total - 1 }));
  };

  const fmtDiscount = (d: Discount) =>
    d.discountType === 'percent' ? `${d.discountPercent}%` : `${(d.discountValue ?? 0).toLocaleString('vi-VN')} ₫`;

  return (
    <div>
      {modal?.open && (
        <DiscountModal initial={modal.data} loading={modalLoading} error={modalError}
          onClose={() => setModal(null)} onSave={handleSave}/>
      )}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Mã giảm giá</h1>
          <p className="text-sm text-slate-500 mt-1">{meta.total} mã đang có</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm">
          <Plus className="w-4 h-4"/> Tạo mã mới
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <form onSubmit={e => { e.preventDefault(); load(1); }} className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm mã code..."
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-full focus:outline-none focus:border-green-500 bg-white"/>
          </form>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500 tracking-wider">
                <th className="p-4 font-semibold">Mã code</th>
                <th className="p-4 font-semibold">Giảm giá</th>
                <th className="p-4 font-semibold">Điều kiện</th>
                <th className="p-4 font-semibold text-center">Đã dùng</th>
                <th className="p-4 font-semibold">Hiệu lực</th>
                <th className="p-4 font-semibold text-center">Trạng thái</th>
                <th className="p-4 font-semibold text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr><td colSpan={7} className="p-10 text-center text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2"/>Đang tải...
                </td></tr>
              )}
              {!loading && discounts.map(d => {
                const now = new Date();
                const expired = d.validUntil && new Date(d.validUntil) < now;
                const notStarted = d.validFrom && new Date(d.validFrom) > now;
                return (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-green-500 shrink-0"/>
                        <span className="font-bold font-mono text-slate-800 text-base tracking-wide">{d.code}</span>
                      </div>
                      {d.description && <p className="text-xs text-slate-400 mt-0.5">{d.description}</p>}
                    </td>
                    <td className="p-4 font-bold text-green-600">{fmtDiscount(d)}
                      {d.maxDiscountAmount && <span className="text-xs text-slate-400 ml-1">(tối đa {d.maxDiscountAmount.toLocaleString('vi-VN')}₫)</span>}
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      {d.minOrderValue ? `Đơn từ ${d.minOrderValue.toLocaleString('vi-VN')}₫` : '—'}
                    </td>
                    <td className="p-4 text-center text-slate-700 font-semibold">
                      {d.usedCount}{d.usageLimit ? `/${d.usageLimit}` : ''}
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      {d.validFrom && <div>Từ: {new Date(d.validFrom).toLocaleDateString('vi-VN')}</div>}
                      {d.validUntil && <div>Đến: {new Date(d.validUntil).toLocaleDateString('vi-VN')}</div>}
                      {!d.validFrom && !d.validUntil && '—'}
                    </td>
                    <td className="p-4 text-center">
                      {expired ? (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-500 border border-red-100">Hết hạn</span>
                      ) : notStarted ? (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-600 border border-yellow-100">Chưa bắt đầu</span>
                      ) : d.isActive ? (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-100">Đang hoạt động</span>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">Tắt</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => openEdit(d)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"><Pencil className="w-4 h-4"/></button>
                        <button onClick={() => handleDelete(d.id)} disabled={deleting === d.id}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors disabled:opacity-40">
                          {deleting === d.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Trash2 className="w-4 h-4"/>}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!loading && discounts.length === 0 && (
                <tr><td colSpan={7} className="p-10 text-center text-slate-400">Chưa có mã giảm giá nào.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
