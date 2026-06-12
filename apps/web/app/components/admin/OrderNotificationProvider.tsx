'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { ShoppingBag, X, ExternalLink, Bell } from 'lucide-react';
import { getAdminOrders } from '../../actions/auth';

interface NewOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone?: string;
  total_amount: number | string;
}

const POLL_INTERVAL = 20_000; // 20 giây

function formatVND(amount: number | string): string {
  const n = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(n)) return String(amount);
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);
}

export default function OrderNotificationProvider() {
  const [queue, setQueue] = useState<NewOrder[]>([]);
  const lastIdRef = useRef<number>(0);
  const initRef = useRef(false);

  const poll = useCallback(async () => {
    try {
      const res = await getAdminOrders();
      if (!res.success || !res.orders?.length) return;

      const orders: NewOrder[] = res.orders;

      if (!initRef.current) {
        // Lần đầu: chỉ lưu baseline, không notify
        initRef.current = true;
        lastIdRef.current = orders[0].id;
        return;
      }

      const fresh = orders.filter(o => o.id > lastIdRef.current);
      if (fresh.length === 0) return;

      lastIdRef.current = Math.max(...fresh.map(o => o.id));
      setQueue(prev => [...fresh.slice(0, 3), ...prev].slice(0, 5));
    } catch {
      // silent fail — không làm crash admin
    }
  }, []);

  useEffect(() => {
    poll();
    const t = setInterval(poll, POLL_INTERVAL);
    return () => clearInterval(t);
  }, [poll]);

  const dismiss = (id: number) => setQueue(prev => prev.filter(o => o.id !== id));

  if (queue.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 w-80">
      {queue.map(order => (
        <OrderToast key={order.id} order={order} onDismiss={() => dismiss(order.id)} />
      ))}
    </div>
  );
}

function OrderToast({ order, onDismiss }: { order: NewOrder; onDismiss: () => void }) {
  const [exiting, setExiting] = useState(false);

  const close = useCallback(() => {
    setExiting(true);
    setTimeout(onDismiss, 280);
  }, [onDismiss]);

  useEffect(() => {
    const t = setTimeout(close, 8000);
    return () => clearTimeout(t);
  }, [close]);

  return (
    <div className={`bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden ${exiting ? 'animate-slide-out-right' : 'animate-slide-in-right'}`}>
      {/* progress bar */}
      <div className="h-1 bg-brand-green w-full" style={{ animation: 'none' }} />

      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5 text-brand-green" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-brand-green" />
                <span className="text-xs font-bold text-brand-green uppercase tracking-wide">Đơn hàng mới</span>
              </div>
              <button onClick={close} className="text-slate-400 hover:text-slate-600 p-0.5 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm font-bold text-slate-900 mt-1">
              #{order.order_number}
            </p>
            <p className="text-xs text-slate-500 truncate">{order.customer_name}</p>
            {order.customer_phone && (
              <p className="text-xs text-slate-400">{order.customer_phone}</p>
            )}
            <p className="text-base font-black text-slate-900 mt-1.5">
              {formatVND(order.total_amount)}
            </p>
          </div>
        </div>

        <Link
          href="/admin/orders"
          onClick={close}
          className="mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 bg-brand-green hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Xem đơn hàng ngay
        </Link>
      </div>
    </div>
  );
}
