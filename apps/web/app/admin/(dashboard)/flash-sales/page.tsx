'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Loader2, X, Zap, Clock, CheckCircle, XCircle } from 'lucide-react';
import { getFlashSales, createFlashSaleAction, updateFlashSaleAction, deleteFlashSaleAction } from '../../../actions/admin';

interface FlashSale {
  id: number; name: string; slug: string; description?: string;
  bannerImageUrl?: string; startTime: string; endTime: string;
  discountType: string; discountValue?: number; discountPercent?: number;
  quantityLimit?: number; quantitySold: number;
  isFeatured: boolean; isActive: boolean; statusTag: string;
  products: any[]; createdAt: string;
}

const STATUS_TAG: Record<string, { label: string; color: string; icon: any }> = {
  active:   { label: 'Đang diễn ra', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle },
  upcoming: { label: 'Sắp diễn ra',  color: 'bg-blue-100 text-blue-700 border-blue-200',   icon: Clock },
  ended:    { label: 'Đã kết thúc',  color: 'bg-slate-100 text-slate-500 border-slate-200', icon: XCircle },
};

const emptyForm = {
  name: '', description: '', bannerImageUrl: '',
  startTime: '', endTime: '',
  discountType: 'percent', discountPercent: '', discountValue: '',
  quantityLimit: '', isFeatured: false, isActive: true,
};

function FlashSaleModal({ initial, onClose, onSave, loading, error }: any) {
  const [form, setForm] = useState({ ...emptyForm, ...initial });
  const set = (k: string) => (e: React.ChangeEvent<any>) =>
    setForm((p: any) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const toLocal = (iso?: string) => iso ? new Date(iso).toISOString().slice(0, 16) : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="font-bold text-slate-800">{initial.id ? 'Sửa Flash Sale' : 'Tạo Flash Sale mới'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5"/></button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">{error}</div>}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Tên chương trình *</label>
            <input required value={form.name} onChange={set('name')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500"
              placeholder="Flash Sale Tháng 6"/>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Mô tả</label>
            <textarea value={form.description} onChange={set('description')} rows={2}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500 resize-none"
              placeholder="Giảm giá sốc chỉ trong 24h"/>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Banner URL</label>
            <input value={form.bannerImageUrl} onChange={set('bannerImageUrl')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500"
              placeholder="https://..."/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Bắt đầu *</label>
              <input required type="datetime-local" value={form.startTime ? toLocal(form.startTime) : form.startTime} onChange={set('startTime')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500"/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Kết thúc *</label>
              <input required type="datetime-local" value={form.endTime ? toLocal(form.endTime) : form.endTime} onChange={set('endTime')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500"/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Loại giảm giá</label>
              <select value={form.discountType} onChange={set('discountType')}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500">
                <option value="percent">Phần trăm (%)</option>
                <option value="fixed">Số tiền cố định (₫)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                {form.discountType === 'percent' ? '% Giảm' : 'Số tiền giảm (₫)'}
              </label>
              {form.discountType === 'percent' ? (
                <input type="number" min="0" max="100" value={form.discountPercent} onChange={set('discountPercent')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500" placeholder="20"/>
              ) : (
                <input type="number" min="0" value={form.discountValue} onChange={set('discountValue')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500" placeholder="500000"/>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Giới hạn số lượng</label>
            <input type="number" min="0" value={form.quantityLimit} onChange={set('quantityLimit')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500" placeholder="Để trống = không giới hạn"/>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isFeatured} onChange={set('isFeatured')} className="w-4 h-4 accent-green-600"/>
              <span className="text-sm font-semibold text-slate-700">Nổi bật trên trang chủ</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={set('isActive')} className="w-4 h-4 accent-green-600"/>
              <span className="text-sm font-semibold text-slate-700">Kích hoạt</span>
            </label>
          </div>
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

export default function FlashSalesPage() {
  const [items, setItems] = useState<FlashSale[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; data: any } | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    const res = await getFlashSales(page);
    if (res.success) { setItems(res.flashSales); setMeta(res.meta); }
    setLoading(false);
  }, []);

  useEffect(() => { load(1); }, [load]);

  const handleSave = async (form: any) => {
    setModalLoading(true); setModalError('');
    const payload = {
      name: form.name, description: form.description || undefined,
      bannerImageUrl: form.bannerImageUrl || undefined,
      startTime: form.startTime, endTime: form.endTime,
      discountType: form.discountType,
      discountPercent: form.discountType === 'percent' && form.discountPercent ? Number(form.discountPercent) : undefined,
      discountValue: form.discountType === 'fixed' && form.discountValue ? Number(form.discountValue) : undefined,
      quantityLimit: form.quantityLimit ? Number(form.quantityLimit) : undefined,
      isFeatured: form.isFeatured, isActive: form.isActive,
    };
    const res = form.id ? await updateFlashSaleAction(form.id, payload) : await createFlashSaleAction(payload);
    setModalLoading(false);
    if (!res.success) { setModalError(res.error || 'Lỗi'); return; }
    setModal(null);
    load(1);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xóa flash sale này? Các sản phẩm trong sale cũng bị xóa.')) return;
    setDeleting(id);
    await deleteFlashSaleAction(id);
    setDeleting(null);
    setItems(prev => prev.filter(i => i.id !== id));
    setMeta(prev => ({ ...prev, total: prev.total - 1 }));
  };

  const fmtDiscount = (item: FlashSale) =>
    item.discountType === 'percent' ? `${item.discountPercent}%` : `${(item.discountValue ?? 0).toLocaleString('vi-VN')} ₫`;

  const fmtDuration = (start: string, end: string) => {
    const s = new Date(start).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    const e = new Date(end).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    return `${s} → ${e}`;
  };

  return (
    <div>
      {modal?.open && (
        <FlashSaleModal initial={modal.data} loading={modalLoading} error={modalError}
          onClose={() => setModal(null)} onSave={handleSave}/>
      )}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-500"/> Flash Sales
          </h1>
          <p className="text-sm text-slate-500 mt-1">{meta.total} chương trình khuyến mãi</p>
        </div>
        <button onClick={() => { setModalError(''); setModal({ open: true, data: {} }); }}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm">
          <Plus className="w-4 h-4"/> Tạo Flash Sale
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin"/>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
          <Zap className="w-12 h-12 text-slate-200 mx-auto mb-3"/>
          <p className="text-slate-400 font-medium">Chưa có flash sale nào.</p>
          <button onClick={() => { setModalError(''); setModal({ open: true, data: {} }); }}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700">
            Tạo ngay
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => {
            const st = STATUS_TAG[item.statusTag] ?? STATUS_TAG.upcoming;
            const Icon = st.icon;
            return (
              <div key={item.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                {item.bannerImageUrl && (
                  <div className="h-28 bg-cover bg-center" style={{ backgroundImage: `url(${item.bannerImageUrl})` }}/>
                )}
                {!item.bannerImageUrl && (
                  <div className="h-28 bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                    <Zap className="w-10 h-10 text-white opacity-60"/>
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-slate-800 text-sm leading-tight">{item.name}</h3>
                    <span className={`shrink-0 flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${st.color}`}>
                      <Icon className="w-3 h-3"/>{st.label}
                    </span>
                  </div>
                  {item.description && <p className="text-xs text-slate-400 mb-3 line-clamp-2">{item.description}</p>}
                  <div className="space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center justify-between">
                      <span>Giảm giá:</span>
                      <span className="font-bold text-green-600 text-sm">{fmtDiscount(item)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Thời gian:</span>
                      <span className="font-medium text-slate-600">{fmtDuration(item.startTime, item.endTime)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Sản phẩm:</span>
                      <span className="font-medium">{item.products.length} sản phẩm</span>
                    </div>
                    {item.quantityLimit && (
                      <div className="flex items-center justify-between">
                        <span>Đã bán:</span>
                        <span className="font-medium">{item.quantitySold}/{item.quantityLimit}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                    {item.isFeatured && (
                      <span className="text-xs text-yellow-600 font-semibold bg-yellow-50 px-2 py-0.5 rounded-full border border-yellow-100">⭐ Nổi bật</span>
                    )}
                    {!item.isFeatured && <span/>}
                    <div className="flex gap-1">
                      <button onClick={() => { setModalError(''); setModal({ open: true, data: item }); }}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"><Pencil className="w-4 h-4"/></button>
                      <button onClick={() => handleDelete(item.id)} disabled={deleting === item.id}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 disabled:opacity-40">
                        {deleting === item.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Trash2 className="w-4 h-4"/>}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
