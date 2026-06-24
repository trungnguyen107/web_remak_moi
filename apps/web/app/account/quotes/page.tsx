"use client";

import { FileText, RefreshCw, ShoppingCart, ChevronRight, Package, X, MapPin, CreditCard, CheckCircle2, Circle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getCustomerSession, getCustomerOrders, cancelOrderAction } from '../../actions/auth';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
  processing: 'bg-purple-100 text-purple-700 border-purple-200',
  shipped: 'bg-sky-100 text-sky-700 border-sky-200',
  delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Chờ xử lý',
  confirmed: 'Đã xác nhận',
  processing: 'Đang chuẩn bị',
  shipped: 'Đang giao',
  delivered: 'Đã hoàn thành',
  cancelled: 'Đã hủy',
};

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Tiền mặt (COD)',
  bank: 'Chuyển khoản',
  momo: 'Ví MoMo',
  zalopay: 'ZaloPay',
};

const STATUS_FLOW = [
  { key: 'pending', label: 'Chờ xử lý' },
  { key: 'confirmed', label: 'Đã xác nhận' },
  { key: 'processing', label: 'Đang chuẩn bị' },
  { key: 'shipped', label: 'Đang giao' },
  { key: 'delivered', label: 'Đã giao' },
];

function OrderTimeline({ status }: { status: string }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl border border-red-200">
        <XCircle className="w-5 h-5 text-red-500 shrink-0" />
        <p className="text-sm font-medium text-red-700">Đơn hàng đã bị hủy</p>
      </div>
    );
  }
  const currentIdx = STATUS_FLOW.findIndex(s => s.key === status);
  return (
    <div className="flex items-start gap-0">
      {STATUS_FLOW.map((step, idx) => {
        const done = idx <= currentIdx;
        return (
          <div key={step.key} className="flex-1 flex flex-col items-center relative">
            {idx < STATUS_FLOW.length - 1 && (
              <div className={`absolute top-3.5 left-1/2 right-0 h-0.5 w-full translate-x-[7px] ${idx < currentIdx ? 'bg-brand-green' : 'bg-slate-200'}`} />
            )}
            <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border-2 ${done ? 'bg-brand-green border-brand-green' : 'bg-white border-slate-300'}`}>
              {done ? <CheckCircle2 className="w-4 h-4 text-white" /> : <Circle className="w-3 h-3 text-slate-300" />}
            </div>
            <p className={`mt-1.5 text-[10px] font-semibold text-center leading-tight px-1 ${done ? 'text-brand-green' : 'text-slate-400'}`}>{step.label}</p>
          </div>
        );
      })}
    </div>
  );
}

function OrderModal({ order, onClose, onCancel }: { order: any; onClose: () => void; onCancel: (id: number) => Promise<void> }) {
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const payment = Array.isArray(order.payments) ? order.payments[0] : order.payments;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">{order.order_number}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {new Date(order.created_at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-5 h-5 text-slate-500" /></button>
        </div>
        <div className="p-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                {STATUS_LABELS[order.status] || order.status}
              </span>
              {order.status === 'pending' && !confirmCancel && (
                <button onClick={() => setConfirmCancel(true)} className="text-xs text-red-500 border border-red-200 hover:border-red-400 px-3 py-1.5 rounded-lg font-medium">
                  Hủy đơn
                </button>
              )}
            </div>
            {confirmCancel && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm">
                <p className="font-semibold text-red-700 mb-3">Xác nhận hủy đơn hàng?</p>
                <div className="flex gap-2">
                  <button onClick={async () => { setCancelling(true); await onCancel(order.id); setCancelling(false); setConfirmCancel(false); }} disabled={cancelling}
                    className="px-3 py-1.5 bg-red-500 text-white text-xs font-bold rounded-lg disabled:opacity-50 flex items-center gap-1">
                    {cancelling && <RefreshCw className="w-3 h-3 animate-spin" />} Xác nhận hủy
                  </button>
                  <button onClick={() => setConfirmCancel(false)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg">Giữ lại</button>
                </div>
              </div>
            )}
            <OrderTimeline status={order.status} />
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-1.5 text-sm">
            <p className="font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Thông tin giao hàng</p>
            <p><span className="text-slate-500">Người nhận:</span> <span className="font-medium">{order.customer_name}</span></p>
            <p><span className="text-slate-500">SĐT:</span> <span className="font-medium">{order.customer_phone}</span></p>
            {order.shipping_address && <p><span className="text-slate-500">Địa chỉ:</span> <span className="font-medium">{order.shipping_address}</span></p>}
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 text-sm">
            <p className="font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5"><CreditCard className="w-4 h-4" /> Thanh toán</p>
            <div className="flex justify-between"><span className="text-slate-500">Phương thức:</span><span className="font-medium">{PAYMENT_LABELS[payment?.payment_method] || payment?.payment_method || '—'}</span></div>
          </div>
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5"><Package className="w-4 h-4" /> Sản phẩm ({order.order_items?.length || 0})</p>
            <div className="space-y-2">
              {(order.order_items || []).map((item: any, i: number) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{item.product_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">x{item.quantity} × {Number(item.unit_price).toLocaleString('vi-VN')} đ</p>
                  </div>
                  <p className="font-bold text-brand-orange">{Number(item.line_total).toLocaleString('vi-VN')} đ</p>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between">
              <span className="font-bold text-slate-700 dark:text-slate-300">Tổng cộng</span>
              <span className="font-bold text-xl text-brand-green">{Number(order.total_amount).toLocaleString('vi-VN')} đ</span>
            </div>
          </div>
          <a href="https://zalo.me/746953828635673162" target="_blank" rel="noopener noreferrer"
            className="w-full py-3 px-4 bg-[#0068FF] hover:bg-[#0052cc] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all text-sm">
            Liên hệ Remak qua Zalo để được hỗ trợ
          </a>
        </div>
      </div>
    </div>
  );
}

export default function QuotesHistoryPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await getCustomerSession();
      if (!user?.email) { setError('Chưa đăng nhập'); setLoading(false); return; }
      const res = await getCustomerOrders(user.email);
      if (res.success) {
        setOrders(res.orders || []);
      } else {
        throw new Error(res.error || 'Không thể tải dữ liệu');
      }
    } catch (e: any) {
      setError(e.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleCancel = async (orderId: number) => {
    const res = await cancelOrderAction(orderId);
    if (res.success) {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...res.order } : o));
      if (selectedOrder?.id === orderId) setSelectedOrder((prev: any) => ({ ...prev, ...res.order }));
    } else {
      alert(res.error || 'Hủy đơn thất bại');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
          <FileText className="w-6 h-6 text-brand-green" /> Lịch sử Báo giá & Đơn hàng
        </h1>
        <button onClick={fetchOrders}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 opacity-50" />
            Đang tải lịch sử...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-red-500">
            <p className="font-medium">{error}</p>
            <button onClick={fetchOrders} className="mt-4 text-sm text-brand-green hover:underline">Thử lại</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="w-8 h-8 text-slate-300 dark:text-slate-600" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium mb-2">Chưa có đơn hàng nào</p>
            <Link href="/" className="text-sm text-brand-green hover:underline font-medium">Bắt đầu mua sắm →</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4 font-semibold">Mã đơn hàng</th>
                  <th className="px-5 py-4 font-semibold">Ngày đặt</th>
                  <th className="px-5 py-4 font-semibold text-center">Sản phẩm</th>
                  <th className="px-5 py-4 font-semibold text-right">Tổng tiền</th>
                  <th className="px-5 py-4 font-semibold text-center">Trạng thái</th>
                  <th className="px-5 py-4 font-semibold text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {orders.map((order) => {
                  const payment = Array.isArray(order.payments) ? order.payments[0] : order.payments;
                  return (
                    <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-bold text-brand-green text-sm">#{order.order_number}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{PAYMENT_LABELS[payment?.payment_method] || payment?.payment_method || '—'}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-500 dark:text-slate-400 text-sm">
                        {new Date(order.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-4 text-center font-semibold text-slate-700 dark:text-slate-300">
                        {order.order_items?.length || 0} SP
                      </td>
                      <td className="px-5 py-4 text-right font-bold text-brand-orange">
                        {Number(order.total_amount).toLocaleString('vi-VN')} đ
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button onClick={() => setSelectedOrder(order)}
                          className="flex items-center gap-1 text-sm font-semibold text-brand-green hover:text-green-700 transition-colors ml-auto">
                          Xem <ChevronRight className="w-4 h-4" />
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

      {selectedOrder && (
        <OrderModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onCancel={handleCancel} />
      )}
    </div>
  );
}
