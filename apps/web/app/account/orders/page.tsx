"use client";

import { Package, RefreshCw, ShoppingCart, X, MapPin, MessageSquare, CreditCard, CheckCircle2, Circle, XCircle, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { cancelOrderAction } from '../../actions/auth';
import { getCustomerSession, getCustomerOrders } from '../../actions/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const STATUS_FLOW = [
  { key: 'pending', label: 'Chờ xử lý', desc: 'Đơn hàng vừa được tạo' },
  { key: 'confirmed', label: 'Đã xác nhận', desc: 'Remak đã xác nhận đơn hàng' },
  { key: 'processing', label: 'Đang chuẩn bị', desc: 'Đang đóng gói và chuẩn bị hàng' },
  { key: 'shipped', label: 'Đang giao', desc: 'Hàng đã được giao cho đơn vị vận chuyển' },
  { key: 'delivered', label: 'Đã giao', desc: 'Giao hàng thành công' },
];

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
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
};

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Tiền mặt (COD)',
  bank: 'Chuyển khoản ngân hàng',
  momo: 'Ví MoMo',
  zalopay: 'ZaloPay',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function OrderTimeline({ status }: { status: string }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-200">
        <XCircle className="w-6 h-6 text-red-500 shrink-0" />
        <div>
          <p className="font-semibold text-red-700">Đơn hàng đã bị hủy</p>
          <p className="text-xs text-red-500 mt-0.5">Liên hệ Remak nếu cần hỗ trợ</p>
        </div>
      </div>
    );
  }

  const currentIdx = STATUS_FLOW.findIndex(s => s.key === status);

  return (
    <div className="relative">
      <div className="flex items-start gap-0">
        {STATUS_FLOW.map((step, idx) => {
          const done = idx <= currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={step.key} className="flex-1 flex flex-col items-center relative">
              {/* Connector line */}
              {idx < STATUS_FLOW.length - 1 && (
                <div className={`absolute top-3.5 left-1/2 right-0 h-0.5 w-full translate-x-[7px] ${idx < currentIdx ? 'bg-brand-green' : 'bg-slate-200'}`} />
              )}
              {/* Circle */}
              <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${
                done ? 'bg-brand-green border-brand-green' : 'bg-white border-slate-300'
              } ${active ? 'ring-4 ring-brand-green/20' : ''}`}>
                {done ? <CheckCircle2 className="w-4 h-4 text-white" /> : <Circle className="w-3 h-3 text-slate-300" />}
              </div>
              {/* Label */}
              <div className="mt-2 text-center px-1">
                <p className={`text-[10px] font-semibold leading-tight ${done ? 'text-brand-green' : 'text-slate-400'}`}>{step.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderDetailModal({ order, onClose, onCancel }: {
  order: any;
  onClose: () => void;
  onCancel: (orderId: number) => Promise<void>;
}) {
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const payment = Array.isArray(order.payments) ? order.payments[0] : order.payments;

  const handleCancel = async () => {
    setCancelling(true);
    await onCancel(order.id);
    setCancelling(false);
    setConfirmCancel(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">{order.order_number}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {new Date(order.created_at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Status + timeline */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={order.status} />
              {order.status === 'pending' && !confirmCancel && (
                <button
                  onClick={() => setConfirmCancel(true)}
                  className="text-xs text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-3 py-1.5 rounded-lg transition-colors font-medium"
                >
                  Hủy đơn hàng
                </button>
              )}
            </div>

            {confirmCancel && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm">
                <p className="font-semibold text-red-700 mb-1">Xác nhận hủy đơn hàng?</p>
                <p className="text-red-600 text-xs mb-3">Hành động này không thể hoàn tác.</p>
                <div className="flex gap-2">
                  <button
                    onClick={handleCancel}
                    disabled={cancelling}
                    className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1"
                  >
                    {cancelling && <RefreshCw className="w-3 h-3 animate-spin" />}
                    Xác nhận hủy
                  </button>
                  <button
                    onClick={() => setConfirmCancel(false)}
                    className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors"
                  >
                    Giữ lại
                  </button>
                </div>
              </div>
            )}

            <OrderTimeline status={order.status} />
          </div>

          {/* Delivery info */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-1.5 text-sm">
            <p className="font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Thông tin giao hàng</p>
            <p><span className="text-slate-500">Người nhận:</span> <span className="font-medium text-slate-900 dark:text-white">{order.customer_name}</span></p>
            <p><span className="text-slate-500">SĐT:</span> <span className="font-medium">{order.customer_phone}</span></p>
            {order.shipping_address && <p className="flex items-start gap-1"><span className="text-slate-500 shrink-0">Địa chỉ:</span> <span className="font-medium">{order.shipping_address}</span></p>}
            {order.notes && <p className="flex items-start gap-1 text-slate-600 italic"><MessageSquare className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" /> {order.notes}</p>}
          </div>

          {/* Payment */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 text-sm">
            <p className="font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5"><CreditCard className="w-4 h-4" /> Thanh toán</p>
            <div className="flex justify-between">
              <span className="text-slate-500">Phương thức:</span>
              <span className="font-medium">{PAYMENT_LABELS[payment?.payment_method] || payment?.payment_method || '—'}</span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-slate-500">Trạng thái:</span>
              <span className="font-medium capitalize">{payment?.status || '—'}</span>
            </div>
          </div>

          {/* Items */}
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5"><Package className="w-4 h-4" /> Sản phẩm</p>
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

          {/* Zalo CTA */}
          <a
            href="https://zalo.me/746953828635673162"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 bg-[#0068FF] hover:bg-[#0052cc] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all text-sm"
          >
            Liên hệ Remak qua Zalo để được hỗ trợ
          </a>
        </div>
      </div>
    </div>
  );
}

export default function AccountOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await getCustomerSession();
      if (!user || !user.email) {
        setError('Chưa đăng nhập');
        setLoading(false);
        return;
      }

      const res = await getCustomerOrders(user.email);
      if (res.success) {
        setOrders(res.orders || []);
      } else {
        throw new Error(res.error || 'Không thể tải đơn hàng');
      }
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra');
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
          <Package className="w-6 h-6 text-brand-green" /> Đơn hàng của tôi
        </h1>
        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 opacity-50" />
            Đang tải đơn hàng...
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
            <p className="text-slate-500 dark:text-slate-400 font-medium mb-2">Bạn chưa có đơn hàng nào</p>
            <Link href="/" className="text-sm text-brand-green hover:underline font-medium">Bắt đầu mua sắm →</Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {orders.map((order) => {
              const payment = Array.isArray(order.payments) ? order.payments[0] : order.payments;
              return (
                <div key={order.id} className="p-5 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5 text-brand-green" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-brand-green text-sm">#{order.order_number}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {new Date(order.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                          {' · '}{order.order_items?.length || 0} sản phẩm
                          {' · '}{PAYMENT_LABELS[payment?.payment_method] || payment?.payment_method || '—'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-row-reverse sm:gap-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-1 text-sm font-semibold text-brand-green hover:text-green-700 transition-colors"
                      >
                        Chi tiết <ChevronRight className="w-4 h-4" />
                      </button>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-900 dark:text-white">{Number(order.total_amount).toLocaleString('vi-VN')} đ</span>
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  </div>

                  {/* Mini timeline */}
                  {order.status !== 'cancelled' && (
                    <div className="mt-4 pl-13">
                      <OrderTimeline status={order.status} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}
