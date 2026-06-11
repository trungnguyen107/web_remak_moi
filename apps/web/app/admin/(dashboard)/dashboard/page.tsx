"use client";

import { ShoppingBag, Package, CheckCircle2, TrendingUp, Users, ArrowUpRight, Clock, FileText, PenSquare } from "lucide-react";
import Link from 'next/link';

export default function AdminDashboard() {
  // Dữ liệu giả định cho dashboard
  const stats = {
    quotes: { value: 124, growth: '+12%', isUp: true },
    products: { value: 245, growth: '+5', isUp: true },
    erpStatus: { value: "Đồng bộ", growth: '98%', isUp: true },
    newCustomers: { value: 48, growth: '+24%', isUp: true },
  };

  const topProducts = [
    { name: 'Bông khoáng Rockwool', sold: 1245, revenue: '124.5M' },
    { name: 'Gỗ tiêu âm đục lỗ', sold: 850, revenue: '212M' },
    { name: 'Mút xốp tiêu âm (Trứng)', sold: 620, revenue: '74M' },
    { name: 'Tấm xốp XPS Foam', sold: 410, revenue: '38M' },
  ];

  return (
    <div className="pb-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-bold text-2xl text-slate-800 dark:text-white font-heading">Dashboard Tổng Quan</h1>
        <div className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <Clock className="w-4 h-4" /> Cập nhật lần cuối: Vừa xong
        </div>
      </div>

      {/* 4 Thẻ Chỉ số */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-20 group-hover:scale-110 transition-transform">
            <ShoppingBag className="w-16 h-16 text-brand-green" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Tổng Yêu cầu Báo giá</p>
          <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{stats.quotes.value}</h3>
            <span className="flex items-center text-sm font-semibold text-green-600 dark:text-green-400 mb-1 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-full border border-green-100 dark:border-green-800/50">
              <TrendingUp className="w-3 h-3 mr-1" /> {stats.quotes.growth}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">So với tháng trước</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-20 group-hover:scale-110 transition-transform">
            <Package className="w-16 h-16 text-blue-500" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Sản phẩm Đang Bán</p>
          <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{stats.products.value}</h3>
            <span className="flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400 mb-1 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full border border-blue-100 dark:border-blue-800/50">
              {stats.products.growth}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Tổng số SKU trên Web</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-20 group-hover:scale-110 transition-transform">
            <CheckCircle2 className="w-16 h-16 text-brand-orange" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Trạng thái ERP</p>
          <div className="flex items-end gap-3">
            <h3 className="text-2xl font-bold text-brand-orange mt-1">{stats.erpStatus.value}</h3>
            <span className="flex items-center text-sm font-semibold text-orange-600 dark:text-orange-400 mb-1 bg-orange-50 dark:bg-orange-900/30 px-2 py-0.5 rounded-full border border-orange-100 dark:border-orange-800/50">
              {stats.erpStatus.growth}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Tỷ lệ map Item Code</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-20 group-hover:scale-110 transition-transform">
            <Users className="w-16 h-16 text-purple-500" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Khách hàng Mới (B2B)</p>
          <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{stats.newCustomers.value}</h3>
            <span className="flex items-center text-sm font-semibold text-purple-600 dark:text-purple-400 mb-1 bg-purple-50 dark:bg-purple-900/30 px-2 py-0.5 rounded-full border border-purple-100 dark:border-purple-800/50">
              <TrendingUp className="w-3 h-3 mr-1" /> {stats.newCustomers.growth}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Đăng ký trong tháng</p>
        </div>
      </div>

      {/* Truy cập nhanh */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Link href="/admin/articles/new" className="group flex items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-brand-green hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-brand-green/10 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-brand-green/20 transition-colors">
            <PenSquare className="w-6 h-6 text-brand-green" />
          </div>
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">Viết bài SEO mới</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Tạo bài viết / tin tức</p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 ml-auto group-hover:text-brand-green transition-colors" />
        </Link>
        <Link href="/admin/articles" className="group flex items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-400 hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
            <FileText className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">Quản lý bài viết</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Xuất bản, sửa, xóa</p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 ml-auto group-hover:text-blue-400 transition-colors" />
        </Link>
        <Link href="/admin/products/new" className="group flex items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-orange-400 hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-orange-50 dark:bg-orange-900/20 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-orange-100 transition-colors">
            <Package className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">Thêm sản phẩm</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Tạo SKU mới</p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 ml-auto group-hover:text-orange-400 transition-colors" />
        </Link>
      </div>

      {/* Biểu đồ giả lập (Bar Chart bằng Tailwind) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm mb-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white text-lg">Biểu đồ Yêu cầu Báo giá</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Số lượng báo giá nhận được trong 6 tháng gần nhất</p>
          </div>
          <select className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-lg text-sm px-3 py-1.5 focus:outline-none focus:border-brand-green">
            <option>6 tháng qua</option>
            <option>Năm nay</option>
          </select>
        </div>
        <div className="h-48 flex items-end justify-between gap-2 px-2 md:px-10 relative">
          {/* Lưới ngang */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 dark:opacity-10">
            <div className="border-t border-slate-400 dark:border-slate-600 w-full"></div>
            <div className="border-t border-slate-400 dark:border-slate-600 w-full"></div>
            <div className="border-t border-slate-400 dark:border-slate-600 w-full"></div>
            <div className="border-t border-slate-400 dark:border-slate-600 w-full"></div>
          </div>
          
          {[45, 62, 85, 54, 98, 124].map((val, idx) => (
            <div key={idx} className="w-full max-w-[40px] md:max-w-[60px] flex flex-col items-center group relative z-10">
              <div className="absolute -top-8 bg-slate-800 dark:bg-slate-700 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                {val}
              </div>
              <div 
                className="w-full bg-brand-green/80 group-hover:bg-brand-green rounded-t-sm transition-all duration-500 ease-out" 
                style={{ height: `${(val / 150) * 100}%` }}
              ></div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-3 whitespace-nowrap">
                Tháng {idx + 1}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sản phẩm Trend */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white text-lg">Sản phẩm Trend (B2B)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Được thêm vào báo giá nhiều nhất tháng này</p>
          </div>
          <Link href="/admin/products" className="text-sm font-semibold text-brand-green hover:text-brand-green-hover flex items-center gap-1">
            Quản lý sản phẩm <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold w-16 text-center">Hạng</th>
                <th className="px-6 py-4 font-semibold">Tên sản phẩm</th>
                <th className="px-6 py-4 font-semibold text-center">Lượt yêu cầu</th>
                <th className="px-6 py-4 font-semibold text-right">Doanh thu dự kiến</th>
                <th className="px-6 py-4 font-semibold text-right">Tỷ lệ</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100 dark:divide-slate-800">
              {topProducts.map((prod, i) => {
                const maxSold = topProducts[0].sold;
                const pct = Math.round((prod.sold / maxSold) * 100);
                return (
                  <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex w-8 h-8 items-center justify-center rounded-lg font-bold text-sm ${
                        i === 0 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' :
                        i === 1 ? 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300' :
                        i === 2 ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' :
                        'bg-slate-50 dark:bg-slate-800 text-slate-400 border border-slate-100 dark:border-slate-700'
                      }`}>#{i + 1}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{prod.name}</div>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-slate-700 dark:text-slate-300">{prod.sold.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-bold text-brand-green">{prod.revenue}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-24 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-green rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-slate-500 w-8 text-right">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
