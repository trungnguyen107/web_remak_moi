"use client";
import Link from 'next/link';
import { MapPin, Phone, Mail } from 'lucide-react';
import FooterLogo from './FooterLogo';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  const isAuthPage = ['/login', '/register', '/admin/login'].includes(pathname || '');
  if (isAuthPage) return null;

  return (
    <footer className="bg-slate-900 text-slate-300 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <FooterLogo />
            <p className="text-sm mb-4">Nhà sản xuất và phân phối vật liệu tiêu âm, cách âm, cách nhiệt, bảo ôn hàng đầu Việt Nam.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Liên kết</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/san-pham" className="hover:text-brand-green">Sản phẩm</Link></li>
              <li><Link href="/giai-phap" className="hover:text-brand-green">Giải pháp</Link></li>
              <li><Link href="/tin-tuc" className="hover:text-brand-green">Tin tức</Link></li>
              <li><Link href="/lien-he" className="hover:text-brand-green">Liên hệ</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Chính sách</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="#" className="hover:text-brand-green">Chính sách bảo mật</Link></li>
              <li><Link href="#" className="hover:text-brand-green">Điều khoản sử dụng</Link></li>
              <li><Link href="#" className="hover:text-brand-green">Chính sách đổi trả</Link></li>
              <li><Link href="#" className="hover:text-brand-green">Chính sách giao hàng</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Liên hệ</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-2">
                <MapPin className="w-4 h-4 flex-shrink-0 text-brand-green" />
                <span>Lô 10, KCN Lại Yên, Hoài Đức, Hà Nội</span>
              </li>
              <li className="flex gap-2">
                <Phone className="w-4 h-4 flex-shrink-0 text-brand-green" />
                <span>024.2282.2282 - 0938.936.696</span>
              </li>
              <li className="flex gap-2">
                <Mail className="w-4 h-4 flex-shrink-0 text-brand-green" />
                <span>tuvankientruc@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 mt-12 pt-8 text-sm text-center text-slate-500">
          <p>© {new Date().getFullYear()} Remak Việt Nam. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
