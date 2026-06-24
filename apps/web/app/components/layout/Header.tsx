"use client";
import Link from 'next/link';
import { Search, ShoppingCart, User, Menu, ChevronDown, MessageSquare, X } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { useI18n } from '../I18nProvider';
import ThemeToggle from '../ui/ThemeToggle';


function RemakLogo({ settings }: { settings?: Record<string, string> }) {
  if (settings?.site_logo && settings.site_logo.trim() !== '') {
    return (
      <div className="relative w-32 h-9 md:w-36 md:h-10 xl:w-44 xl:h-12 flex items-center">
        <img src={settings.site_logo} alt={settings.site_name || "Logo"} className="object-contain object-left w-full h-full" />
      </div>
    );
  }
  return (
    <div className="relative w-32 h-9 md:w-36 md:h-10 xl:w-44 xl:h-12 flex items-center">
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
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) router.push(`/tim-kiem?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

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
    { id: 1, label: 'Trang chủ', url: '/' },
    { id: 2, label: 'Sản phẩm', url: '/san-pham' },
    { id: 3, label: 'Giải pháp', url: '/giai-phap' },
    { id: 4, label: 'Dự án', url: '/du-an' },
    { id: 5, label: 'Tin tức', url: '/tin-tuc' },
    { id: 6, label: 'Liên hệ', url: '/lien-he' }
  ];
  
  let menuItems: any[] = defaultMenu;
  const customItems: any[] | null = (() => {
    if (propMenuItems && Array.isArray(propMenuItems) && propMenuItems.length > 0) return propMenuItems;
    if (settings?.header_menu) {
      try {
        const parsed = typeof settings.header_menu === 'string' ? JSON.parse(settings.header_menu) : settings.header_menu;
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return null;
  })();
  if (customItems) {
    // Merge: keep custom items, append any default items whose URL isn't present
    const customUrls = new Set(customItems.map((i: any) => i.url));
    const missing = defaultMenu.filter(d => !customUrls.has(d.url));
    menuItems = [...customItems, ...missing];
  }

  const headerTextStyle = textColor && textColor.startsWith('#') ? { color: textColor } : {};
  const headerTextClass = textColor && !textColor.startsWith('#') ? textColor : 'text-slate-800 dark:text-slate-100 hover:text-brand-orange';

  return (
    <>
      {/* Top Bar for header text & phone */}
      {(settings?.header_text || settings?.header_phone) && (
        <div className="w-full bg-ink text-cream/85 text-xs py-1.5 hidden md:block border-b border-warm-border/20">
          <div className="w-full px-4 xl:px-12 mx-auto max-w-[1800px] flex justify-between items-center">
            {settings?.header_text ? (
              <div dangerouslySetInnerHTML={{ __html: settings.header_text }} className="prose prose-sm prose-invert max-w-none [&_p]:m-0 [&_a]:text-brand-orange hover:[&_a]:text-brand-orange" />
            ) : null}
            {settings?.header_phone && (
              <div className="flex items-center gap-1 font-medium text-[11px] tracking-wide">
                HOTLINE: <a href={`tel:${settings.header_phone.replace(/\D/g, '')}`} className="text-brand-orange hover:text-white transition-colors animate-pulse font-black text-sm">{settings.header_phone}</a>
              </div>
            )}
          </div>
        </div>
      )}
      <header className="header-float">
        <div className="w-full px-3 md:px-6 mx-auto h-16 flex items-center justify-between gap-1.5 md:gap-4 relative">
          {/* Left Group: Logo */}
          <div className="flex items-center justify-start flex-shrink-0">
            <Link href="/" className="flex items-center z-50 shrink-0">
              <RemakLogo settings={settings} />
            </Link>
          </div>
          
          {/* Center Group: Navigation */}
          <div className="hidden lg:flex items-center justify-center flex-1 min-w-0 px-4 z-10">
            <nav className="flex items-center gap-2.5 xl:gap-6 2xl:gap-8 font-sans">
              {menuItems.map((item: any) => (
                <Link key={item.id || item.url} href={item.url} className={`shrink-0 whitespace-nowrap text-[13px] lg:text-[14px] xl:text-[15px] font-bold uppercase tracking-wider menu-link-effect transition-colors duration-200 ${headerTextClass}`} style={headerTextStyle}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Group: Search & Actions */}
          <div className="flex items-center justify-end flex-shrink-0 gap-1 sm:gap-2">

            {/* Expandable search */}
            {searchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 focus-within:border-brand-orange transition-colors">
                <input
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Tìm sản phẩm..."
                  className="bg-transparent outline-none text-sm text-ink dark:text-cream placeholder-slate-400 w-40 sm:w-52"
                  onKeyDown={e => e.key === 'Escape' && setSearchOpen(false)}
                />
                <button type="submit" className="text-brand-orange hover:text-brand-orange/80 shrink-0">
                  <Search className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(''); }} className="text-slate-400 hover:text-slate-600 shrink-0">
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="text-ink dark:text-cream hover:text-brand-orange w-8 h-8 flex items-center justify-center transition-colors shrink-0"
                title="Tìm kiếm"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>
            )}

            {/* Cart */}
            <button
              className="text-ink dark:text-cream hover:text-brand-orange relative w-8 h-8 flex items-center justify-center transition-colors shrink-0"
              onClick={() => setIsOpen(true)}
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* Account */}
            <Link href={isLoggedIn ? "/account" : "/login"} className="text-ink dark:text-cream hover:text-brand-orange hidden sm:flex items-center gap-1.5 transition-colors shrink-0">
              {isLoggedIn ? (
                <>
                  <div className="w-7 h-7 rounded-full bg-brand-green flex items-center justify-center shrink-0">
                    <span className="text-cream text-xs font-bold">{initials}</span>
                  </div>
                  <span className="text-xs font-semibold max-w-[80px] truncate hidden xl:inline-block">
                    {customerName ?? 'Tài khoản'}
                  </span>
                </>
              ) : (
                <>
                  <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
                    <User className="w-[15px] h-[15px] text-slate-500" />
                  </div>
                  <span className="text-xs font-semibold hidden xl:inline-block">Đăng nhập</span>
                </>
              )}
            </Link>

            {/* Language */}
            <div className="relative hidden md:block">
              <button
                className="flex items-center gap-0.5 border border-slate-200 dark:border-white/10 rounded-full px-2.5 py-1 hover:border-slate-400 dark:hover:border-zinc-600 text-ink dark:text-cream transition-colors"
                onClick={() => setIsLangOpen(!isLangOpen)}
              >
                <span className="text-xs font-semibold uppercase">{lang}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {isLangOpen && (
                <div className="absolute right-0 top-full mt-2 w-36 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/5 shadow-xl rounded-xl overflow-hidden py-1 z-50">
                  {[
                    { code: 'VN', label: 'Tiếng Việt', flag: '🇻🇳' },
                    { code: 'EN', label: 'English', flag: '🇺🇸' },
                    { code: 'ZH', label: '中文', flag: '🇨🇳' },
                  ].map(l => (
                    <button key={l.code} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-zinc-800 flex items-center gap-2 text-slate-700 dark:text-slate-200"
                      onClick={() => { setLang(l.code as any); document.cookie = `NEXT_LOCALE=${l.code}; path=/; max-age=31536000`; window.location.reload(); }}>
                      <span>{l.flag}</span>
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
              className="text-ink dark:text-cream hover:text-brand-orange lg:hidden w-9 h-9 flex items-center justify-center transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* CTA Button */}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-ai-chat'))}
              className="hidden xl:flex items-center gap-2 bg-brand-green text-white hover:bg-brand-green-hover px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-sm shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="whitespace-nowrap">Tư vấn</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-16 left-0 w-full bg-cream dark:bg-[#0d0c0b] border-b border-warm-border dark:border-white/5 shadow-xl py-5 px-6 flex flex-col gap-4 font-sans z-40">
            {menuItems.map((item: any) => (
              <Link key={item.id || item.url} href={item.url} className="text-lg text-ink dark:text-cream hover:text-brand-orange capitalize tracking-tight" onClick={() => setIsMobileMenuOpen(false)}>
                {item.label}
              </Link>
            ))}
            <div className="h-px bg-warm-border dark:bg-white/5" />
            <div className="flex items-center gap-4">
              {[['VN','Tiếng Việt'],['EN','English'],['ZH','中文']].map(([code, label]) => (
                <button key={code} className={`text-sm font-semibold ${lang === code ? 'text-brand-orange' : 'text-warm-muted'}`}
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
