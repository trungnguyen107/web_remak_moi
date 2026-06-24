"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ShoppingBag, FileText, Users, Package, Shield,
  BarChart2, MessageSquare, Tag, Zap, Folder, LayoutTemplate, ExternalLink, RefreshCw,
} from "lucide-react";
import LogoutButton from "./LogoutButton";

const NAV = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/products", icon: Package, label: "Sản phẩm" },
  { href: "/admin/categories", icon: Folder, label: "Danh mục" },
  { href: "/admin/orders", icon: ShoppingBag, label: "Đơn hàng" },
  { href: "/admin/articles", icon: FileText, label: "Bài viết" },
  { href: "/admin/appearance", icon: LayoutTemplate, label: "Giao diện" },
  { href: "/admin/customers", icon: Users, label: "Khách hàng" },
  { href: "/admin/users", icon: Shield, label: "Người dùng (Admin)" },
];

const MARKETING = [
  { href: "/admin/discounts", icon: Tag, label: "Mã giảm giá" },
  { href: "/admin/flash-sales", icon: Zap, label: "Flash Sales" },
];

const SYSTEM = [
  { href: "/admin/analytics", icon: BarChart2, label: "Analytics" },
  { href: "/admin/contacts", icon: MessageSquare, label: "Tin nhắn" },
  { href: "/admin/erp-sync", icon: RefreshCw, label: "Đồng bộ ERP" },
];

function NavItem({ href, icon: Icon, label }: { href: string; icon: any; label: string }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/admin/dashboard" && pathname?.startsWith(href));
  return (
    <Link
      href={href}
      className={`flex items-center px-4 py-2.5 rounded-lg transition-colors text-sm font-medium ${
        active
          ? "bg-brand-green text-white shadow-sm"
          : "hover:bg-slate-800 hover:text-white text-slate-400"
      }`}
    >
      <Icon className="w-4 h-4 mr-3 shrink-0" />
      {label}
    </Link>
  );
}

export default function AdminSidebar() {
  return (
    <aside className="w-60 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col hidden md:flex shrink-0">
      <div className="p-5 border-b border-slate-800">
        <Link href="/admin/dashboard" className="inline-block">
          <div className="relative w-32 h-9 flex items-center brightness-0 invert">
            <img
              src="https://lh3.googleusercontent.com/9x66H6Vcr60VgrrNCO_JTdWZhxLJ9FNSSXTHNV1z3BkDdL6PF6lhZouDgYTz9hZ3-LDvVPaMWb7oWMBsZGm2mR9a97ZWbCCfQkMewIEj0JX1NbzU8vbX34XTFYb3sJ2OOZKoKM3b=w336-h80-no"
              alt="Remak Vietnam"
              className="object-contain object-left w-full h-full"
            />
          </div>
          <span className="text-white/50 text-[9px] font-semibold block tracking-[0.2em] mt-1 pl-0.5">
            ADMINISTRATION
          </span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV.map((item) => <NavItem key={item.href} {...item} />)}

        <div className="pt-4 pb-1 px-4">
          <span className="text-[10px] uppercase tracking-widest text-slate-600 font-semibold">Marketing</span>
        </div>
        {MARKETING.map((item) => <NavItem key={item.href} {...item} />)}

        <div className="pt-4 pb-1 px-4">
          <span className="text-[10px] uppercase tracking-widest text-slate-600 font-semibold">Hệ thống</span>
        </div>
        {SYSTEM.map((item) => <NavItem key={item.href} {...item} />)}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-1">
        <a
          href="/api/preview-site"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center px-4 py-2.5 hover:bg-slate-800 hover:text-white rounded-lg transition-colors text-slate-400 text-sm"
        >
          <ExternalLink className="w-4 h-4 mr-3" /> Xem trang chủ
        </a>
        <LogoutButton />
      </div>
    </aside>
  );
}
