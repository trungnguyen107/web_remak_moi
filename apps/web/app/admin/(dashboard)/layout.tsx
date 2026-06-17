import Link from "next/link";
import { LayoutDashboard, ShoppingBag, FileText, Users, Package, Shield, BarChart2, MessageSquare, Tag, Zap, Folder, LayoutTemplate } from "lucide-react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LogoutButton from "./LogoutButton";
import OrderNotificationProvider from "../../components/admin/OrderNotificationProvider";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token');

  if (!token) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen font-sans bg-slate-50 dark:bg-slate-950 flex text-slate-900 dark:text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-800">
          <Link href="/admin/dashboard" className="inline-block relative">
            <div className="relative w-36 h-10 flex items-center brightness-0 invert">
              <img
                src="https://lh3.googleusercontent.com/9x66H6Vcr60VgrrNCO_JTdWZhxLJ9FNSSXTHNV1z3BkDdL6PF6lhZouDgYTz9hZ3-LDvVPaMWb7oWMBsZGm2mR9a97ZWbCCfQkMewIEj0JX1NbzU8vbX34XTFYb3sJ2OOZKoKM3b=w336-h80-no"
                alt="Remak Vietnam"
                className="object-contain object-left w-full h-full"
              />
            </div>
            <span className="text-white/70 text-[9px] leading-none ml-6 font-semibold block tracking-[0.25em] mt-1">
              ADMINISTRATION
            </span>
          </Link>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <Link href="/admin/dashboard" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
          </Link>
          <Link href="/admin/products" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <Package className="w-5 h-5 mr-3" /> Sản phẩm
          </Link>
          <Link href="/admin/products/attributes" className="flex items-center pl-12 pr-4 py-1.5 hover:bg-slate-800 hover:text-white rounded-lg text-sm text-slate-400 transition-colors">
            <span className="mr-2">•</span> Thuộc tính sản phẩm
          </Link>
          <Link href="/admin/categories" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <Folder className="w-5 h-5 mr-3" /> Danh mục (Categories)
          </Link>
          <Link href="/admin/orders" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <ShoppingBag className="w-5 h-5 mr-3" /> Đơn hàng
          </Link>
          <Link href="/admin/articles" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <FileText className="w-5 h-5 mr-3" /> Bài viết (Tin tức)
          </Link>
          <Link href="/admin/pages" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors text-amber-300">
            <LayoutTemplate className="w-5 h-5 mr-3" /> Trang tĩnh (Pages)
          </Link>
          <a href="/?edit=true" target="_blank" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors text-brand-green font-bold">
            <LayoutTemplate className="w-5 h-5 mr-3" /> Page Builder (Live)
          </a>
          <Link href="/admin/appearance" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <Tag className="w-5 h-5 mr-3" /> Giao diện
          </Link>
          <Link href="/admin/customers" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <Users className="w-5 h-5 mr-3" /> Khách hàng
          </Link>
          <Link href="/admin/users" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <Shield className="w-5 h-5 mr-3" /> Người dùng (Admin)
          </Link>

          <div className="pt-2 pb-1 px-4">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Marketing</span>
          </div>
          <Link href="/admin/discounts" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <Tag className="w-5 h-5 mr-3" /> Mã giảm giá
          </Link>
          <Link href="/admin/flash-sales" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <Zap className="w-5 h-5 mr-3" /> Flash Sales
          </Link>

          <div className="pt-2 pb-1 px-4">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Hệ thống</span>
          </div>
          <Link href="/admin/analytics" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <BarChart2 className="w-5 h-5 mr-3" /> Analytics
          </Link>
          <Link href="/admin/contacts" className="flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <MessageSquare className="w-5 h-5 mr-3" /> Tin nhắn liên hệ
          </Link>
        </nav>
        
        <div className="p-4 border-t border-slate-800">
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
        {/* Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-16 shrink-0 flex items-center justify-between px-8">
          <Link href="/admin/dashboard" className="font-medium text-slate-500 dark:text-slate-400 hover:text-brand-green transition-colors">Hệ thống Quản trị B2B Remak</Link>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-brand-green flex items-center justify-center text-white font-bold text-sm">
              AD
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Admin Remak</span>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>

      {/* Real-time order notifications */}
      <OrderNotificationProvider />
    </div>
  );
}
