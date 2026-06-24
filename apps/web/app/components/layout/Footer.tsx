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
  const footerBgClass = bgColor && !bgColor.startsWith('#') ? bgColor : 'bg-ink dark:bg-[#0a0908]';

  const footerTextStyle = textColor && textColor.startsWith('#') ? { color: textColor } : {};
  const footerTextClass = textColor && !textColor.startsWith('#') ? textColor : 'text-cream/60';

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
    <footer className={`${footerBgClass} py-14 border-t border-white/5`} style={footerBgStyle}>
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <FooterLogo />
            <p className={`text-sm leading-relaxed mt-3 mb-4 ${footerTextClass}`} style={footerTextStyle}>{aboutText || defaultAboutText}</p>
          </div>
          <div>
            <h4 className={`text-xs font-bold uppercase tracking-[0.15em] mb-5 ${textColor && textColor.startsWith('#') ? '' : 'text-cream/90'}`} style={footerTextStyle}>{col1Title || defaultCol1Title}</h4>
            <ul className={`flex flex-wrap gap-x-6 gap-y-2.5 text-sm ${footerTextClass}`} style={footerTextStyle}>
              {(col1Links || defaultCol1Links).map((link, i) => (
                <li key={i}><Link href={link.url} className="hover:text-cream transition-colors">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className={`text-xs font-bold uppercase tracking-[0.15em] mb-5 ${textColor && textColor.startsWith('#') ? '' : 'text-cream/90'}`} style={footerTextStyle}>{col2Title || defaultCol2Title}</h4>
            <ul className={`flex flex-wrap gap-x-6 gap-y-2.5 text-sm ${footerTextClass}`} style={footerTextStyle}>
              {(col2Links || defaultCol2Links).map((link, i) => (
                <li key={i}><Link href={link.url} className="hover:text-cream transition-colors">{link.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className={`mt-12 pt-8 border-t border-white/5 text-xs text-center tracking-wide ${footerTextClass}`} style={footerTextStyle}>
          {copyright || `© ${new Date().getFullYear()} Remak Việt Nam. All rights reserved.`}
        </div>
      </div>
    </footer>
  );
}
