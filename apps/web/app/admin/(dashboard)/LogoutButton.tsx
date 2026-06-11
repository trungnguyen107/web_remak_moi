"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { logoutAdmin } from "../../actions/auth";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await logoutAdmin();
    window.location.href = "/";
  };

  return (
    <button 
      onClick={handleLogout}
      className="w-full flex items-center px-4 py-3 hover:bg-slate-800 hover:text-white rounded-lg transition-colors text-slate-400"
    >
      <LogOut className="w-5 h-5 mr-3" /> Đăng xuất
    </button>
  );
}
