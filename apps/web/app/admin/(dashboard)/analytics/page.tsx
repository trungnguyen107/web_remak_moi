'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, ShoppingCart, DollarSign, Users, Package, Clock, ArrowUpRight } from 'lucide-react';
import { getAnalyticsDashboard } from '../../../actions/admin';
import Link from 'next/link';

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  pending:    { label: 'Chờ xác nhận', color: 'bg-yellow-100 text-yellow-700' },
  confirmed:  { label: 'Đã xác nhận',  color: 'bg-blue-100 text-blue-700' },
  processing: { label: 'Đang xử lý',   color: 'bg-purple-100 text-purple-700' },
  shipped:    { label: 'Đang giao',     color: 'bg-indigo-100 text-indigo-700' },
  delivered:  { label: 'Đã giao',       color: 'bg-green-100 text-green-700' },
  cancelled:  { label: 'Đã hủy',        color: 'bg-red-100 text-red-700' },
};

function StatCard({ label, value, sub, growth, icon: Icon, color }: any) {
  const isUp = growth >= 0;
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm relative overflow-hidden">
      <div className={`absolute top-0 right-0 p-4 opacity-10`}>
        <Icon className={`w-16 h-16 ${color}`} />
      </div>
      <p className="text-sm font-medium text-slate-500 mb-2">{label}</p>
      <div className="flex items-end gap-2">
        <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
        {growth !== undefined && (
          <span className={`flex items-center text-xs font-semibold mb-1 px-2 py-0.5 rounded-full ${isUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {isUp ? <TrendingUp className="w-3 h-3 mr-0.5"/> : <TrendingDown className="w-3 h-3 mr-0.5"/>}
            {isUp ? '+' : ''}{growth}%
          </span>
        )}
      </div>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalyticsDashboard().then(r => {
      if (r.success) setData(r.data);
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-slate-400">
      <div className="animate-spin w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full" />
    </div>
  );

  if (!data) return <div className="text-red-500 p-4">Không thể tải dữ liệu analytics.</div>;

  const s = data.summary;
  const maxOrders = Math.max(...data.monthlyChart.map((m: any) => m.orders), 1);

  const fmt = (n: number) => n >= 1_000_000
    ? (n / 1_000_000).toFixed(1) + 'M'
    : n >= 1_000 ? (n / 1_000).toFixed(0) + 'K' : String(n);
  const fmtVND = (n: number) => n >= 1_000_000_000
    ? (n / 1_000_000_000).toFixed(1) + ' tỷ'
    : n >= 1_000_000 ? (n / 1_000_000).toFixed(0) + ' triệu'
    : n.toLocaleString('vi-VN') + ' ₫';

  return (
    <div className="pb-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Analytics & Thống kê</h1>
        <span className="text-sm text-slate-400 flex items-center gap-1"><Clock className="w-4 h-4"/>Dữ liệu thực tế từ DB</span>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Đơn hàng tháng này" value={s.ordersThisMonth}
          sub={`Tổng: ${s.totalOrders} đơn`} growth={s.ordersGrowth}
          icon={ShoppingCart} color="text-green-500"/>
        <StatCard label="Doanh thu tháng này" value={fmtVND(s.revenueThisMonth)}
          sub={`Tổng: ${fmtVND(s.totalRevenue)}`} growth={s.revenueGrowth}
          icon={DollarSign} color="text-blue-500"/>
        <StatCard label="Khách hàng mới" value={s.newCustomersThisMonth}
          sub={`Tổng: ${s.totalCustomers} khách`}
          icon={Users} color="text-purple-500"/>
        <StatCard label="Sản phẩm đang bán" value={s.activeProducts}
          sub={`Tổng SKU: ${s.totalProducts}`}
          icon={Package} color="text-orange-500"/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Bar chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-1">Đơn hàng 6 tháng gần nhất</h3>
          <p className="text-xs text-slate-400 mb-6">Số lượng đơn hàng theo tháng</p>
          <div className="h-48 flex items-end justify-between gap-2 px-2 relative">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
              {[0,1,2,3].map(i => <div key={i} className="border-t border-slate-400 w-full"/>)}
            </div>
            {data.monthlyChart.map((m: any, i: number) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative z-10">
                <span className="text-xs text-slate-500 font-semibold opacity-0 group-hover:opacity-100 transition-opacity absolute -top-6 bg-slate-800 text-white px-1.5 py-0.5 rounded text-[10px]">{m.orders}</span>
                <div className="w-full bg-green-500/80 hover:bg-green-500 rounded-t transition-all duration-300"
                  style={{ height: `${Math.max((m.orders / maxOrders) * 100, 4)}%` }}/>
                <span className="text-[10px] text-slate-400 whitespace-nowrap">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">Trạng thái đơn hàng</h3>
          <div className="space-y-3">
            {data.ordersByStatus.map((s: any) => {
              const info = STATUS_LABEL[s.status] ?? { label: s.status, color: 'bg-slate-100 text-slate-600' };
              return (
                <div key={s.status} className="flex items-center justify-between">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${info.color}`}>{info.label}</span>
                  <span className="font-bold text-slate-700 text-sm">{s.count}</span>
                </div>
              );
            })}
            {data.ordersByStatus.length === 0 && <p className="text-slate-400 text-sm">Chưa có đơn hàng</p>}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">Đơn hàng gần nhất</h3>
          <Link href="/admin/orders" className="text-sm text-green-600 font-semibold flex items-center gap-1 hover:underline">
            Xem tất cả <ArrowUpRight className="w-4 h-4"/>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase text-slate-500 tracking-wider border-b border-slate-100">
                <th className="px-5 py-3 font-semibold">Mã đơn</th>
                <th className="px-5 py-3 font-semibold">Khách hàng</th>
                <th className="px-5 py-3 font-semibold text-right">Tổng tiền</th>
                <th className="px-5 py-3 font-semibold text-center">Trạng thái</th>
                <th className="px-5 py-3 font-semibold text-right">Ngày tạo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recentOrders.map((o: any) => {
                const info = STATUS_LABEL[o.status] ?? { label: o.status, color: 'bg-slate-100 text-slate-600' };
                return (
                  <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-green-600 font-bold">{o.orderNumber}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-slate-800">{o.customerName}</div>
                      <div className="text-xs text-slate-400">{o.customerEmail}</div>
                    </td>
                    <td className="px-5 py-3 text-right font-bold text-slate-800">{o.totalAmount.toLocaleString('vi-VN')} ₫</td>
                    <td className="px-5 py-3 text-center">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${info.color}`}>{info.label}</span>
                    </td>
                    <td className="px-5 py-3 text-right text-slate-400 text-xs">
                      {new Date(o.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                );
              })}
              {data.recentOrders.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400">Chưa có đơn hàng</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
