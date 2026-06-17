"use client";
import Link from 'next/link';
import { Search, ShoppingCart, User, Menu, ChevronDown, MessageSquare, X } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useI18n } from '../I18nProvider';
import ThemeToggle from '../ui/ThemeToggle';


function RemakLogo({ settings }: { settings?: Record<string, string> }) {
  if (settings?.site_logo) {
    return (
      <div className="relative w-36 h-10 md:w-44 md:h-12 flex items-center">
        <img src={settings.site_logo} alt={settings.site_name || "Logo"} className="object-contain object-left w-full h-full" />
      </div>
    );
  }
  return (
    <div className="relative w-36 h-10 md:w-44 md:h-12 flex items-center">
      <img
        src="https://lh3.googleusercontent.com/9x66H6Vcr60VgrrNCO_JTdWZhxLJ9FNSSXTHNV1z3BkDdL6PF6lhZouDgYTz9hZ3-LDvVPaMWb7oWMBsZGm2mR9a97ZWbCCfQkMewIEj0JX1NbzU8vbX34XTFYb3sJ2OOZKoKM3b=w336-h80-no"
        alt="Remak Vietnam — Vật liệu cách âm, cách nhiệt tieuam.com"
        className="object-contain object-left w-full h-full"
        onError={(e) => {
          /* fallback to text logo if CDN fails */
          (e.currentTarget as HTMLImageElement).style.display = 'none';
          const parent = e.currentTarget.parentElement;
          if (parent && !parent.querySelector('span')) {
            parent.innerHTML = '<span style="font-family:var(--font-be-vietnam-pro),sans-serif;font-weight:900;font-style:italic;color:#22c55e;font-size:22px;letter-spacing:-1px;text-transform:uppercase">Remak<sup style="font-size:10px;font-weight:700">®</sup></span>';
          }
        }}
      />
    </div>
  );
}

export default function Header({ 
  isAuthenticated, 
  isAdmin, 
  customerName, 
  settings,
  bgColor,
  textColor,
  menuAlign,
  menuItems: propMenuItems
}: { 
  isAuthenticated: boolean; 
  isAdmin: boolean; 
  customerName?: string | null; 
  settings?: Record<string, string>;
  bgColor?: string;
  textColor?: string;
  menuAlign?: string;
  menuItems?: any[];
}) {
  const pathname = usePathname();
  const { setIsOpen, items } = useCartStore();
  const { lang, setLang, t } = useI18n();
  const cartItemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated);

  useEffect(() => {
    setIsLoggedIn(isAuthenticated);
  }, [isAuthenticated]);

  const isAuthPage = ['/login', '/register', '/admin/login'].includes(pathname || '');
  if (isAuthPage) return null;
  if (pathname?.startsWith('/admin')) return null;

  const nameParts = customerName ? customerName.trim().split(/\s+/) : [];
  const initials = nameParts.length >= 2
    ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
    : nameParts.length === 1 ? nameParts[0][0].toUpperCase() : 'K';

  const defaultMenu = [
    { id: 1, label: t('home'), url: '/' },
    { id: 2, label: t('products'), url: '/san-pham' },
    { id: 3, label: t('contact'), url: '/lien-he' }
  ];
  
  let menuItems = propMenuItems || defaultMenu;
  if (!propMenuItems && settings?.header_menu) {
    try {
      menuItems = typeof settings.header_menu === 'string' ? JSON.parse(settings.header_menu) : settings.header_menu;
    } catch {}
  }

  const headerBgStyle = bgColor && bgColor.startsWith('#') ? { backgroundColor: bgColor } : {};
  const headerBgClass = bgColor && !bgColor.startsWith('#') ? bgColor : 'bg-white/95 dark:bg-[#020617]/95';
  
  const headerTextStyle = textColor && textColor.startsWith('#') ? { color: textColor } : {};
  const headerTextClass = textColor && !textColor.startsWith('#') ? textColor : 'text-gray-700 dark:text-slate-300';
  
  const alignClass = menuAlign === 'center' ? 'mx-auto' : menuAlign === 'right' ? 'ml-auto mr-4' : 'mr-auto ml-10';

  return (
    <>
      {/* Top Bar for header text & phone */}
      {(settings?.header_text || settings?.header_phone) && (
        <div className="w-full bg-slate-900 text-slate-200 text-xs py-1.5 hidden md:block">
          <div className="container mx-auto px-4 flex justify-between items-center">
            {settings?.header_text ? (
              <div dangerouslySetInnerHTML={{ __html: settings.header_text }} className="prose prose-sm prose-invert max-w-none [&_p]:m-0 [&_a]:text-brand-green hover:[&_a]:text-brand-green-hover" />
            ) : null}
            {settings?.header_phone && (
              <div className="flex items-center gap-1 font-semibold">
                Hotline: <a href={`tel:${settings.header_phone.replace(/\D/g, '')}`} className="text-brand-green hover:text-white transition-colors">{settings.header_phone}</a>
              </div>
            )}
          </div>
        </div>
      )}
      <header className={`sticky top-0 z-50 w-full backdrop-blur-md border-b border-slate-200/60 dark:border-white/5 shadow-sm transition-colors ${headerBgClass}`} style={headerBgStyle}>
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center z-50 shrink-0">
          <RemakLogo settings={settings} />
        </Link>

        {/* Desktop Navigation */}
        <nav className={`hidden lg:flex items-center gap-6 font-heading ${alignClass}`}>
          {menuItems.map((item: any) => (
            <Link key={item.id || item.url} href={item.url} className={`text-sm font-bold hover:text-brand-green uppercase tracking-wide ${headerTextClass}`} style={headerTextStyle}>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right side icons */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0 ml-auto lg:ml-0">
          <form
            action="/tim-kiem"
            className="hidden md:flex items-center bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full px-3 py-1.5 focus-within:ring-2 focus-within:ring-brand-green/20 focus-within:border-brand-green transition-all"
          >
            <Search className="w-4 h-4 text-gray-400 mr-2" />
            <input
              type="text"
              name="q"
              placeholder={t('search_placeholder')}
              className="bg-transparent border-none outline-none text-sm w-28 lg:w-40 placeholder-gray-400 dark:placeholder-slate-500 text-gray-700 dark:text-slate-200"
            />
          </form>

          {/* Cart */}
          <button
            className="text-gray-600 dark:text-slate-400 hover:text-brand-green relative w-9 h-9 flex items-center justify-center"
            onClick={() => setIsOpen(true)}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </button>

          {/* Account */}
          <Link href={isLoggedIn ? "/account" : "/login"} className="text-gray-600 dark:text-slate-400 hover:text-brand-green hidden sm:flex items-center gap-1.5">
            {isLoggedIn ? (
              <div className="flex items-center gap-1.5">
                <div className="w-7 h-7 rounded-full bg-brand-green flex items-center justify-center shrink-0">
                  <span className="text-white text-xs font-bold">{initials}</span>
                </div>
                <span className="text-sm font-semibold max-w-[100px] truncate text-slate-700 dark:text-slate-300">
                  {customerName ?? 'Tài khoản'}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <User className="w-4 h-4 text-slate-500" />
                </div>
                <span className="text-sm font-bold uppercase tracking-wide hidden lg:inline-block text-slate-700 dark:text-slate-300">
                  Tài khoản
                </span>
              </div>
            )}
          </Link>

          {/* Language */}
          <div className="relative hidden sm:block">
            <button
              className="flex items-center gap-1 border border-gray-200 dark:border-slate-700 rounded-full px-2 py-1.5 hover:border-gray-300 dark:hover:border-slate-600 text-gray-600 dark:text-slate-400"
              onClick={() => setIsLangOpen(!isLangOpen)}
            >
              <span className="text-[10px] font-bold uppercase">{lang}</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {isLangOpen && (
              <div className="absolute right-0 top-full mt-2 w-32 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 shadow-lg rounded-lg overflow-hidden py-1 z-50">
                {[
                  { code: 'VN', label: 'Tiếng Việt', bg: 'bg-red-500' },
                  { code: 'EN', label: 'English', bg: 'bg-blue-800' },
                  { code: 'ZH', label: '中文', bg: 'bg-red-600' },
                ].map(l => (
                  <button key={l.code} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2 dark:text-slate-300"
                    onClick={() => { setLang(l.code as any); document.cookie = `NEXT_LOCALE=${l.code}; path=/; max-age=31536000`; window.location.reload(); }}>
                    <span className={`w-4 h-4 ${l.bg} rounded-sm inline-block`}></span>
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <ThemeToggle />

          {/* Mobile Menu Button */}
          <button
            className="text-gray-600 dark:text-slate-400 hover:text-brand-green lg:hidden w-9 h-9 flex items-center justify-center"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* CTA Button */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('open-ai-chat'))}
            className="hidden lg:flex items-center gap-2 bg-brand-green hover:bg-brand-green-hover text-white px-4 py-2 rounded-full text-sm font-semibold transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            {t('consult_now')} &rarr;
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-16 left-0 w-full bg-white dark:bg-[#020617] border-b border-slate-100 dark:border-white/5 shadow-lg py-4 px-4 flex flex-col gap-4 font-heading z-40">
          {menuItems.map((item: any) => (
            <Link key={item.id || item.url} href={item.url} className="text-base font-bold text-gray-800 dark:text-slate-200 hover:text-brand-green uppercase" onClick={() => setIsMobileMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
          <div className="h-px bg-slate-100 dark:bg-slate-700" />
          <div className="flex items-center gap-4">
            {[['VN','Tiếng Việt'],['EN','English'],['ZH','中文']].map(([code, label]) => (
              <button key={code} className={`text-sm font-bold ${lang === code ? 'text-brand-green' : 'text-slate-500 dark:text-slate-400'}`}
                onClick={() => { setLang(code as any); document.cookie = `NEXT_LOCALE=${code}; path=/; max-age=31536000`; window.location.reload(); }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
    </>
  );
}
