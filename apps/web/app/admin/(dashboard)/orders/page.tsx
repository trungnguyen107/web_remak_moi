'use client';

import { useEffect, useState, useTransition } from 'react';
import { getAdminOrders, updateOrderStatusAction } from '../../../actions/auth';
import { Package, RefreshCw, ChevronDown, Search, Eye } from 'lucide-react';

// ── constants ────────────────────────────────────────────────────────────────

const STATUSES = [
  { value: 'all',        label: 'Tất cả' },
  { value: 'pending',    label: 'Chờ xác nhận' },
  { value: 'confirmed',  label: 'Đã xác nhận' },
  { value: 'processing', label: 'Đang xử lý' },
  { value: 'shipped',    label: 'Đang giao' },
  { value: 'delivered',  label: 'Đã giao' },
  { value: 'cancelled',  label: 'Đã huỷ' },
];

const NEXT_STATUS: Record<string, string> = {
  pending:    'confirmed',
  confirmed:  'processing',
  processing: 'shipped',
  shipped:    'delivered',
};

const STATUS_STYLE: Record<string, string> = {
  pending:    'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  confirmed:  'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  processing: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  shipped:    'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  delivered:  'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  cancelled:  'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

// ── helpers ──────────────────────────────────────────────────────────────────

function fmtVND(n: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n);
}

function fmtDate(d: string) {
  return new Date(d).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ── component ────────────────────────────────────────────────────────────────

export default function AdminOrders() {
  const [orders, setOrders]             = useState<any[]>([]);
  const [filter, setFilter]             = useState('all');
  const [search, setSearch]             = useState('');
  const [loading, setLoading]           = useState(true);
  const [selected, setSelected]         = useState<any | null>(null);
  const [isPending, startTransition]    = useTransition();
  const [statusMsg, setStatusMsg]       = useState('');

  const load = async (status = filter) => {
    setLoading(true);
    const r = await getAdminOrders({ status });
    setOrders(r.orders ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const filtered = orders.filter(o =>
    !search ||
    o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer_email?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer_phone?.includes(search) ||
    o.erp_quotation_id?.toLowerCase().includes(search.toLowerCase())
  );

  const handleStatusUpdate = (orderId: number, newStatus: string) => {
    startTransition(async () => {
      const r = await updateOrderStatusAction(orderId, newStatus);
      if (r.success) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        if (selected?.id === orderId) setSelected((s: any) => ({ ...s, status: newStatus }));
        setStatusMsg('Đã cập nhật trạng thái');
        setTimeout(() => setStatusMsg(''), 2000);
      } else {
        alert(r.error || 'Lỗi cập nhật');
      }
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white">Quản lý Đơn hàng</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{orders.length} đơn hàng</p>
        </div>
        <button onClick={() => load()} className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:border-brand-green hover:text-brand-green transition-colors">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Làm mới
        </button>
      </div>

      {/* Toast */}
      {statusMsg && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white text-sm font-bold px-4 py-2.5 shadow-lg">
          {statusMsg}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
        {/* Status tabs */}
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map(s => (
            <button
              key={s.value}
              onClick={() => setFilter(s.value)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === s.value
                  ? 'bg-brand-green text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text" placeholder="Tìm đơn, khách hàng..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-green w-56"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 mx-auto animate-spin mb-2" />
            <p className="text-sm">Đang tải...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Không có đơn hàng nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[800px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left">Mã đơn / ERP</th>
                  <th className="px-4 py-3 text-left">Khách hàng</th>
                  <th className="px-4 py-3 text-left">Ngày đặt</th>
                  <th className="px-4 py-3 text-right">Tổng tiền</th>
                  <th className="px-4 py-3 text-left">Thanh toán</th>
                  <th className="px-4 py-3 text-left">Trạng thái</th>
                  <th className="px-4 py-3 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((o: any) => {
                  const stStyle = STATUS_STYLE[o.status] ?? 'bg-slate-100 text-slate-600';
                  const stLabel = STATUSES.find(s => s.value === o.status)?.label ?? o.status;
                  const nextSt  = NEXT_STATUS[o.status];

                  return (
                    <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3">
                        {o.erp_quotation_id ? (
                          <>
                            <span className="font-bold text-indigo-700 dark:text-indigo-400 text-xs">{o.erp_quotation_id}</span>
                            <p className="text-[10px] text-slate-400 mt-0.5">#{o.order_number}</p>
                          </>
                        ) : (
                          <span className="font-bold text-slate-900 dark:text-white text-xs">#{o.order_number}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800 dark:text-slate-200 text-xs">{o.customer_name}</p>
                        <p className="text-slate-400 dark:text-slate-500 text-[11px]">{o.customer_email}</p>
                        {o.customer_phone && <p className="text-slate-400 text-[11px]">{o.customer_phone}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {fmtDate(o.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white text-xs whitespace-nowrap">
                        {fmtVND(Number(o.total_amount))}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 ${
                          o.payments?.[0]?.status === 'paid'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                        }`}>
                          {o.payments?.[0]?.status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                        </span>
                        <p className="text-[10px] text-slate-400 mt-0.5">{o.payments?.[0]?.payment_method?.toUpperCase() ?? ''}</p>
                      </td>
                      <td className="px-4 py-3">
                        {/* Inline status dropdown */}
                        <div className="relative inline-block">
                          <select
                            value={o.status}
                            disabled={isPending || o.status === 'delivered' || o.status === 'cancelled'}
                            onChange={e => handleStatusUpdate(o.id, e.target.value)}
                            className={`appearance-none pl-2 pr-7 py-1 text-[11px] font-semibold border-0 cursor-pointer disabled:opacity-60 disabled:cursor-default focus:outline-none ${stStyle}`}
                          >
                            {STATUSES.filter(s => s.value !== 'all').map(s => (
                              <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-50" />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setSelected(o)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-brand-green transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" /> Chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
            {/* Modal header */}
            <div className="sticky top-0 bg-white dark:bg-slate-900 px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                {selected.erp_quotation_id ? (
                  <>
                    <h2 className="font-black text-indigo-700 dark:text-indigo-400">{selected.erp_quotation_id}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">#{selected.order_number} · {fmtDate(selected.created_at)}</p>
                  </>
                ) : (
                  <>
                    <h2 className="font-black text-slate-900 dark:text-white">#{selected.order_number}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">{fmtDate(selected.created_at)}</p>
                  </>
                )}
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-lg font-bold px-2">✕</button>
            </div>

            <div className="p-6 space-y-5">
              {/* Status update in modal */}
              <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Trạng thái:</span>
                <select
                  value={selected.status}
                  disabled={isPending || selected.status === 'delivered' || selected.status === 'cancelled'}
                  onChange={e => handleStatusUpdate(selected.id, e.target.value)}
                  className={`appearance-none px-3 py-1.5 text-xs font-bold border-0 cursor-pointer focus:outline-none ${STATUS_STYLE[selected.status] ?? ''}`}
                >
                  {STATUSES.filter(s => s.value !== 'all').map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
                {NEXT_STATUS[selected.status] && (
                  <button
                    disabled={isPending}
                    onClick={() => handleStatusUpdate(selected.id, NEXT_STATUS[selected.status])}
                    className="ml-auto text-xs font-bold bg-brand-green text-white px-3 py-1.5 hover:bg-brand-green-hover transition-colors disabled:opacity-60"
                  >
                    → {STATUSES.find(s => s.value === NEXT_STATUS[selected.status])?.label}
                  </button>
                )}
              </div>

              {/* Customer info */}
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Thông tin khách hàng</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-slate-500">Họ tên:</span> <span className="font-medium text-slate-900 dark:text-white">{selected.customer_name}</span></div>
                  <div><span className="text-slate-500">Email:</span> <span className="font-medium text-slate-900 dark:text-white">{selected.customer_email}</span></div>
                  {selected.customer_phone && (
                    <div><span className="text-slate-500">SĐT:</span> <span className="font-medium text-slate-900 dark:text-white">{selected.customer_phone}</span></div>
                  )}
                  <div><span className="text-slate-500">Địa chỉ:</span> <span className="font-medium text-slate-900 dark:text-white">{selected.shipping_address}{selected.shipping_city ? `, ${selected.shipping_city}` : ''}</span></div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Sản phẩm</h3>
                <div className="space-y-2">
                  {(selected.order_items ?? []).map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-200 text-sm">{item.product_name}</p>
                        <p className="text-xs text-slate-400">{item.product_sku} × {item.quantity}</p>
                      </div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{fmtVND(Number(item.line_total))}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="bg-slate-50 dark:bg-slate-800 p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Tạm tính</span><span>{fmtVND(Number(selected.subtotal))}</span>
                </div>
                {Number(selected.discount_amount) > 0 && (
                  <div className="flex justify-between text-green-600"><span>Giảm giá</span><span>-{fmtVND(Number(selected.discount_amount))}</span></div>
                )}
                {Number(selected.shipping_cost) > 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-400"><span>Vận chuyển</span><span>{fmtVND(Number(selected.shipping_cost))}</span></div>
                )}
                <div className="flex justify-between font-black text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700 pt-2 mt-1">
                  <span>Tổng cộng</span><span className="text-brand-green">{fmtVND(Number(selected.total_amount))}</span>
                </div>
              </div>

              {/* Payment */}
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Thanh toán</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  Phương thức: <strong>{selected.payments?.[0]?.payment_method?.toUpperCase() ?? 'N/A'}</strong> —{' '}
                  <span className={selected.payments?.[0]?.status === 'paid' ? 'text-green-600 font-bold' : 'text-amber-600 font-bold'}>
                    {selected.payments?.[0]?.status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                  </span>
                </p>
              </div>

              {/* ERP Quotation */}
              {selected.erp_quotation_id && (
                <div className="flex items-center gap-2 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 text-sm">
                  <span className="text-indigo-500 font-semibold text-xs uppercase tracking-wide">ERPNext:</span>
                  <span className="font-bold text-indigo-700 dark:text-indigo-300">{selected.erp_quotation_id}</span>
                </div>
              )}

              {/* Notes */}
              {selected.notes && (
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Ghi chú khách</h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 bg-yellow-50 dark:bg-yellow-900/20 p-3 border-l-2 border-yellow-400">{selected.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
