"use client";

import Link from 'next/link';
import { User, FileText, Settings, LogOut, ArrowLeft, Package, Heart } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api/client';
import { logoutCustomer } from '../actions/auth';
import { useCartStore } from '../store/cartStore';

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ fullName?: string; email?: string } | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    import('../actions/auth').then(({ getCustomerSession }) => {
      getCustomerSession().then((data) => {
        if (data) {
          setUser(data);
        } else {
          window.location.href = '/login';
        }
      }).finally(() => setChecking(false));
    });
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="w-8 h-8 border-2 border-brand-green border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Đang xác thực...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <aside className="w-full md:w-64 flex-shrink-0">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-brand-green/5 dark:bg-brand-green/10">
                <div className="w-16 h-16 rounded-full bg-brand-green/10 dark:bg-brand-green/20 flex items-center justify-center text-brand-green mb-3 mx-auto">
                  <User className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-center text-slate-900 dark:text-white">{user?.fullName || 'Khách Hàng'}</h3>
                <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-1">{user?.email || 'Đang tải...'}</p>
              </div>
              <nav className="p-3 space-y-1">
                <Link href="/account" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brand-green dark:hover:text-brand-green transition-colors font-medium">
                  <User className="w-5 h-5" />
                  Tổng quan
                </Link>
                <Link href="/account/orders" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brand-green dark:hover:text-brand-green transition-colors font-medium">
                  <Package className="w-5 h-5" />
                  Quản lý đơn hàng
                </Link>
                <Link href="/account/quotes" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brand-green dark:hover:text-brand-green transition-colors font-medium">
                  <FileText className="w-5 h-5" />
                  Lịch sử báo giá
                </Link>
                <Link href="/account/wishlist" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brand-green dark:hover:text-brand-green transition-colors font-medium">
                  <Heart className="w-5 h-5" />
                  Sản phẩm yêu thích
                </Link>
                <Link href="/account/profile" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brand-green dark:hover:text-brand-green transition-colors font-medium">
                  <Settings className="w-5 h-5" />
                  Hồ sơ công ty
                </Link>
                <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
                <button
                  onClick={async () => {
                    useCartStore.getState().clearCart();
                    await logoutCustomer();
                    window.location.href = "/";
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium"
                >
                  <LogOut className="w-5 h-5" />
                  Đăng xuất
                </button>
              </nav>
            </div>
            <Link href="/" className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-brand-green dark:hover:text-brand-green mt-6 px-4">
              <ArrowLeft className="w-4 h-4" />
              Quay lại cửa hàng
            </Link>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
