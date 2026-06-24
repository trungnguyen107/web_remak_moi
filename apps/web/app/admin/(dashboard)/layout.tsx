import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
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
    <div className="admin-layout min-h-screen font-sans bg-slate-50 flex text-slate-900">
      <AdminSidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 shrink-0 flex items-center justify-between px-8">
          <span className="font-medium text-slate-500">Hệ thống Quản trị B2B Remak</span>
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-full bg-brand-green flex items-center justify-center text-white font-bold text-sm shrink-0">
              AD
            </div>
            <span className="text-sm font-medium text-slate-700 whitespace-nowrap">Admin Remak</span>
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
