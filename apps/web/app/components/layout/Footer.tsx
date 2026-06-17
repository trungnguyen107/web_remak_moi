"use client";
import Link from 'next/link';
import { MapPin, Phone, Mail } from 'lucide-react';
import FooterLogo from './FooterLogo';
import { usePathname } from 'next/navigation';

export default function Footer({ 
  settings, 
  bgColor, 
  textColor,
  aboutText,
  col1Title,
  col1Links,
  col2Title,
  col2Links,
  copyright
}: { 
  settings?: Record<string, string>, 
  bgColor?: string, 
  textColor?: string,
  aboutText?: string,
  col1Title?: string,
  col1Links?: any[],
  col2Title?: string,
  col2Links?: any[],
  copyright?: string
}) {
  const pathname = usePathname();
  const isAuthPage = ['/login', '/register', '/admin/login'].includes(pathname || '');
  if (isAuthPage) return null;

  const footerBgStyle = bgColor && bgColor.startsWith('#') ? { backgroundColor: bgColor } : {};
  const footerBgClass = bgColor && !bgColor.startsWith('#') ? bgColor : 'bg-slate-900';
  
  const footerTextStyle = textColor && textColor.startsWith('#') ? { color: textColor } : {};
  const footerTextClass = textColor && !textColor.startsWith('#') ? textColor : 'text-slate-300';

  const defaultAboutText = "Nhà sản xuất và phân phối vật liệu tiêu âm, cách âm, cách nhiệt, bảo ôn hàng đầu Việt Nam.";
  const defaultCol1Title = "Liên kết";
  const defaultCol1Links = [
    { label: "Sản phẩm", url: "/san-pham" },
    { label: "Giải pháp", url: "/giai-phap" },
    { label: "Tin tức", url: "/tin-tuc" },
    { label: "Liên hệ", url: "/lien-he" }
  ];
  const defaultCol2Title = "Chính sách";
  const defaultCol2Links = [
    { label: "Chính sách bảo mật", url: "#" },
    { label: "Điều khoản sử dụng", url: "#" },
    { label: "Chính sách đổi trả", url: "#" },
    { label: "Chính sách giao hàng", url: "#" }
  ];

  return (
    <footer className={`${footerBgClass} text-slate-300 py-12`} style={footerBgStyle}>
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <FooterLogo />
            <p className={`text-sm mb-4 ${footerTextClass}`} style={footerTextStyle}>{aboutText || defaultAboutText}</p>
          </div>
          <div>
            <h4 className={`font-bold mb-4 ${textColor && textColor.startsWith('#') ? '' : 'text-white'}`} style={footerTextStyle}>{col1Title || defaultCol1Title}</h4>
            <ul className={`space-y-2 text-sm ${footerTextClass}`} style={footerTextStyle}>
              {(col1Links || defaultCol1Links).map((link, i) => (
                <li key={i}><Link href={link.url} className="hover:text-brand-green">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className={`font-bold mb-4 ${textColor && textColor.startsWith('#') ? '' : 'text-white'}`} style={footerTextStyle}>{col2Title || defaultCol2Title}</h4>
            <ul className={`space-y-2 text-sm ${footerTextClass}`} style={footerTextStyle}>
              {(col2Links || defaultCol2Links).map((link, i) => (
                <li key={i}><Link href={link.url} className="hover:text-brand-green">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
          </div>
        </div>
        <div className={`mt-12 pt-8 border-t border-slate-800 text-sm text-center ${footerTextClass}`} style={footerTextStyle}>
          {copyright || `© ${new Date().getFullYear()} Remak Việt Nam. All rights reserved.`}
        </div>
      </div>
    </footer>
  );
}
