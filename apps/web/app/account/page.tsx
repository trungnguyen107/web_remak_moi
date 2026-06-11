import { Package, Clock, CheckCircle2, FileText } from 'lucide-react';
import Link from 'next/link';
import { getCustomerSession, getCustomerOrders } from '../actions/auth';
import { redirect } from 'next/navigation';

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  pending:    { label: 'Chờ xác nhận', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' },
  confirmed:  { label: 'Đã xác nhận',  cls: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
  processing: { label: 'Đang xử lý',   cls: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
  shipped:    { label: 'Đang giao',     cls: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' },
  delivered:  { label: 'Đã giao',       cls: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
  cancelled:  { label: 'Đã huỷ',        cls: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
};

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default async function AccountOverview() {
  const session = await getCustomerSession();
  if (!session) redirect('/login');

  const { orders = [] } = await getCustomerOrders((session as any).email);

  const counts = {
    pending:    orders.filter((o: any) => ['pending', 'confirmed', 'processing'].includes(o.status)).length,
    shipping:   orders.filter((o: any) => o.status === 'shipped').length,
    delivered:  orders.filter((o: any) => o.status === 'delivered').length,
  };

  const recent = orders.slice(0, 5);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tổng quan tài khoản</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="w-11 h-11 bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Đang xử lý</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{counts.pending}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="w-11 h-11 bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Đang giao</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{counts.shipping}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="w-11 h-11 bg-green-50 dark:bg-green-900/20 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Hoàn thành</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{counts.delivered}</p>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-green" /> Đơn hàng gần đây
          </h2>
          <Link href="/account/orders" className="text-xs font-bold text-brand-green hover:underline">Xem tất cả</Link>
        </div>

        {recent.length === 0 ? (
          <div className="px-5 py-12 text-center text-slate-400 dark:text-slate-500">
            <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Chưa có đơn hàng nào</p>
            <Link href="/san-pham" className="mt-3 inline-flex text-xs text-brand-green font-semibold hover:underline">
              Khám phá sản phẩm →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[480px]">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left font-medium">Mã đơn</th>
                  <th className="px-5 py-3 text-left font-medium">Ngày đặt</th>
                  <th className="px-5 py-3 text-right font-medium">Tổng tiền</th>
                  <th className="px-5 py-3 text-left font-medium">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recent.map((o: any) => {
                  const st = STATUS_LABEL[o.status] ?? { label: o.status, cls: 'bg-slate-100 text-slate-600' };
                  return (
                    <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-3.5">
                        <Link href={`/account/orders/${o.id}`} className="font-semibold text-slate-900 dark:text-white hover:text-brand-green">
                          #{o.order_number}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{fmtDate(o.created_at)}</td>
                      <td className="px-5 py-3.5 text-right font-bold text-slate-800 dark:text-slate-200">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(o.total_amount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold ${st.cls}`}>
                          {st.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
