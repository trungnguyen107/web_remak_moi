"use client";

import { useState, useEffect, useMemo } from "react";
import { FileText, Search, Eye, AlertCircle, RefreshCw, X, ChevronDown, MapPin, MessageSquare, Package, CreditCard, Pencil, Trash2 } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const STATUS_FLOW = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'] as const;

const STATUS_LABELS: Record<string, string> = {
  pending: 'Chờ xử lý',
  confirmed: 'Đã xác nhận',
  processing: 'Đang xử lý',
  shipped: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50',
  confirmed: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/50',
  processing: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800/50',
  shipped: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-400 dark:border-sky-800/50',
  delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50',
  cancelled: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50',
};

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Tiền mặt (COD)',
  bank: 'Chuyển khoản',
  momo: 'Ví MoMo',
  zalopay: 'ZaloPay',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[status] || STATUS_COLORS.pending}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function EditOrderModal({ order, onClose, onSave }: {
  order: any;
  onClose: () => void;
  onSave: (orderId: number, data: any) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    customer_name: order.customer_name || '',
    customer_phone: order.customer_phone || '',
    customer_email: order.customer_email || '',
    shipping_address: order.shipping_address || '',
    notes: order.notes || '',
  });

  const handleSave = async () => {
    setSaving(true);
    await onSave(order.id, form);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white">Sửa đơn hàng #{order.order_number}</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-5 h-5 text-slate-500" /></button>
        </div>
        <div className="p-5 space-y-4">
          {[
            { label: 'Tên khách hàng', key: 'customer_name' },
            { label: 'Số điện thoại', key: 'customer_phone' },
            { label: 'Email', key: 'customer_email' },
            { label: 'Địa chỉ giao hàng', key: 'shipping_address' },
          ].map(({ label, key }) => (
            <div key={key}>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>
              <input
                type="text"
                value={(form as any)[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green"
              />
            </div>
          ))}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Ghi chú</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green resize-none"
            />
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-2.5 bg-brand-green hover:bg-green-700 text-white font-bold rounded-lg text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
            Lưu thay đổi
          </button>
          <button onClick={onClose} className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-lg text-sm transition-colors">
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
}

function OrderDetailModal({ order, onClose, onStatusChange, onEdit, onDelete }: {
  order: any;
  onClose: () => void;
  onStatusChange: (orderId: number, status: string) => Promise<void>;
  onEdit: (order: any) => void;
  onDelete: (orderId: number) => Promise<void>;
}) {
  const [updating, setUpdating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const currentIdx = STATUS_FLOW.indexOf(order.status as any);
  const nextStatus = currentIdx >= 0 && currentIdx < STATUS_FLOW.length - 1 ? STATUS_FLOW[currentIdx + 1] : null;

  const handleAdvance = async () => {
    if (!nextStatus) return;
    setUpdating(true);
    await onStatusChange(order.id, nextStatus);
    setUpdating(false);
  };

  const handleCancel = async () => {
    setUpdating(true);
    await onStatusChange(order.id, 'cancelled');
    setUpdating(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(order.id);
    setDeleting(false);
    onClose();
  };

  const payment = Array.isArray(order.payments) ? order.payments[0] : order.payments;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-white">{order.order_number}</h2>
            <p className="text-sm text-slate-500 mt-0.5">{new Date(order.created_at).toLocaleString('vi-VN')}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(order)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 hover:text-brand-green"
              title="Sửa đơn"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-slate-500 hover:text-red-500"
              title="Xóa đơn"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Delete confirmation */}
          {confirmDelete && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-sm">
              <p className="font-bold text-red-700 dark:text-red-400 mb-1">Xác nhận xóa đơn hàng này?</p>
              <p className="text-red-600 dark:text-red-500 text-xs mb-3">Hành động không thể hoàn tác. Toàn bộ dữ liệu đơn hàng sẽ bị xóa vĩnh viễn.</p>
              <div className="flex gap-2">
                <button onClick={handleDelete} disabled={deleting}
                  className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg flex items-center gap-1 disabled:opacity-50">
                  {deleting && <RefreshCw className="w-3 h-3 animate-spin" />} Xóa vĩnh viễn
                </button>
                <button onClick={() => setConfirmDelete(false)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg">Hủy</button>
              </div>
            </div>
          )}

          {/* Status + actions */}
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={order.status} />
            {order.status !== 'cancelled' && order.status !== 'delivered' && (
              <>
                {nextStatus && (
                  <button
                    onClick={handleAdvance}
                    disabled={updating}
                    className="px-3 py-1.5 bg-brand-green hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {updating ? <RefreshCw className="w-3 h-3 animate-spin" /> : <ChevronDown className="w-3 h-3 rotate-[-90deg]" />}
                    Chuyển → {STATUS_LABELS[nextStatus]}
                  </button>
                )}
                <button
                  onClick={handleCancel}
                  disabled={updating}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-lg border border-red-200 transition-colors disabled:opacity-50"
                >
                  Hủy đơn
                </button>
              </>
            )}
          </div>

          {/* Customer info */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-2">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2"><Package className="w-4 h-4" /> Thông tin khách hàng</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-slate-500">Tên:</span> <span className="font-medium text-slate-900 dark:text-white">{order.customer_name}</span></div>
              <div><span className="text-slate-500">SĐT:</span> <span className="font-medium text-slate-900 dark:text-white">{order.customer_phone}</span></div>
              <div className="col-span-2"><span className="text-slate-500">Email:</span> <span className="font-medium text-slate-900 dark:text-white">{order.customer_email}</span></div>
              {order.shipping_address && (
                <div className="col-span-2 flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-700 dark:text-slate-300">{order.shipping_address}</span>
                </div>
              )}
              {order.notes && (
                <div className="col-span-2 flex items-start gap-1.5">
                  <MessageSquare className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-600 dark:text-slate-400 italic">{order.notes}</span>
                </div>
              )}
            </div>
          </div>

          {/* Payment info */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-2">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2"><CreditCard className="w-4 h-4" /> Thanh toán</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-slate-500">Phương thức:</span> <span className="font-medium">{PAYMENT_LABELS[payment?.payment_method] || payment?.payment_method || '—'}</span></div>
              <div><span className="text-slate-500">Trạng thái:</span> <span className="font-medium">{payment?.status || '—'}</span></div>
            </div>
          </div>

          {/* Order items */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Danh sách sản phẩm</h3>
            <div className="space-y-2">
              {(order.order_items || []).map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white truncate">{item.product_name}</p>
                    <p className="text-slate-500 text-xs mt-0.5">x{item.quantity} × {Number(item.unit_price).toLocaleString('vi-VN')} đ</p>
                  </div>
                  <p className="font-bold text-brand-orange ml-4">{Number(item.line_total).toLocaleString('vi-VN')} đ</p>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <span className="font-bold text-slate-700 dark:text-slate-300">Tổng cộng</span>
              <span className="font-bold text-xl text-brand-green">{Number(order.total_amount).toLocaleString('vi-VN')} đ</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminQuotesPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [editingOrder, setEditingOrder] = useState<any | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/orders`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setOrders(data);
    } catch (err: any) {
      setError(err.message || "Không thể tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Cập nhật thất bại');
      const updated = await res.json();
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
      if (selectedOrder?.id === orderId) setSelectedOrder(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEditSave = async (orderId: number, data: any) => {
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Cập nhật thất bại');
      const updated = await res.json();
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
      if (selectedOrder?.id === orderId) setSelectedOrder(updated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (orderId: number) => {
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Xóa thất bại');
      setOrders(prev => prev.filter(o => o.id !== orderId));
      setSelectedOrder(null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return orders;
    const q = search.toLowerCase();
    return orders.filter(o =>
      o.order_number?.toLowerCase().includes(q) ||
      o.customer_name?.toLowerCase().includes(q) ||
      o.customer_phone?.includes(q) ||
      o.customer_email?.toLowerCase().includes(q)
    );
  }, [orders, search]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-heading">Báo giá & Đơn hàng</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Quản lý đơn hàng đặt từ website (Sẽ kết nối đồng bộ ERP sau)
          </p>
        </div>
        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Tổng đơn hàng", value: orders.length },
          { label: "Chờ xử lý", value: orders.filter(o => o.status === 'pending').length },
          { label: "Đang giao", value: orders.filter(o => o.status === 'shipped' || o.status === 'processing').length },
          { label: "Doanh thu ước tính", value: orders.reduce((s, o) => s + Number(o.total_amount), 0).toLocaleString('vi-VN') + ' đ' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Tìm mã đơn, tên, SĐT, email..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 opacity-50" />
              Đang tải dữ liệu...
            </div>
          ) : error ? (
            <div className="p-12 text-center text-red-500">
              <AlertCircle className="w-8 h-8 mx-auto mb-4 opacity-50" />
              {error}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-500 dark:text-slate-400">
              <FileText className="w-8 h-8 mx-auto mb-4 opacity-50" />
              {search ? 'Không tìm thấy đơn hàng phù hợp' : 'Chưa có đơn hàng nào'}
            </div>
          ) : (
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 dark:bg-slate-950/50 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-4 font-medium">Mã Đơn</th>
                  <th className="px-6 py-4 font-medium">Khách hàng</th>
                  <th className="px-6 py-4 font-medium">Sản phẩm</th>
                  <th className="px-6 py-4 font-medium">Tổng tiền</th>
                  <th className="px-6 py-4 font-medium">Thanh toán</th>
                  <th className="px-6 py-4 font-medium">Trạng thái</th>
                  <th className="px-6 py-4 font-medium text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((order) => {
                  const payment = Array.isArray(order.payments) ? order.payments[0] : order.payments;
                  return (
                    <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900 dark:text-white">{order.order_number}</div>
                        <div className="text-xs text-slate-500 mt-1">{new Date(order.created_at).toLocaleDateString('vi-VN')}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900 dark:text-slate-200">{order.customer_name}</div>
                        <div className="text-xs text-slate-500 mt-1">{order.customer_phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-slate-700 dark:text-slate-300">{order.order_items?.length || 0} sản phẩm</div>
                        <div className="text-xs text-slate-500 mt-1 max-w-[200px] truncate">
                          {order.order_items?.map((i: any) => i.product_name).join(', ')}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-brand-orange">
                        {Number(order.total_amount).toLocaleString('vi-VN')} đ
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-300">
                        {PAYMENT_LABELS[payment?.payment_method] || payment?.payment_method || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 text-slate-400 hover:text-brand-green bg-slate-50 dark:bg-slate-800 hover:bg-brand-green/10 rounded-lg transition-colors"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedOrder && !editingOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={handleStatusChange}
          onEdit={(o) => { setEditingOrder(o); }}
          onDelete={handleDelete}
        />
      )}

      {/* Edit Modal */}
      {editingOrder && (
        <EditOrderModal
          order={editingOrder}
          onClose={() => setEditingOrder(null)}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}
