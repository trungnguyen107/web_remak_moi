"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

type Lang = 'VN' | 'EN' | 'ZH';

interface I18nContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
  formatPrice: (price: number | string) => string;
}

const vi = {
  "home": "Trang chủ",
  "products": "Sản phẩm",
  "solutions": "Giải pháp",
  "projects": "Dự án",
  "news": "Tin tức",
  "contact": "Liên hệ",
  "search_placeholder": "Tìm vật liệu...",
  "consult_now": "Tư vấn ngay",
  "popular": "Phổ biến:",
  "add_to_quote": "Thêm giỏ hàng hoặc báo giá",
  "your_problem": "Bắt đầu từ vấn đề của bạn",
  "all_products": "Tất cả sản phẩm",
  "search_results_for": "Kết quả tìm kiếm cho:",
  "cart": "Giỏ hàng",
  "checkout": "Thanh toán",
  "admin_login": "Đăng nhập Admin",
  "customer_login": "Đăng nhập Khách",
  "register": "Đăng ký"
};

const en = {
  "home": "Home",
  "products": "Products",
  "solutions": "Solutions",
  "projects": "Projects",
  "news": "News",
  "contact": "Contact",
  "search_placeholder": "Search materials...",
  "consult_now": "Consult now",
  "popular": "Popular:",
  "add_to_quote": "Add to Quote",
  "your_problem": "Start from your problem",
  "all_products": "All Products",
  "search_results_for": "Search results for:",
  "cart": "Cart",
  "checkout": "Checkout",
  "admin_login": "Admin Login",
  "customer_login": "Customer Login",
  "register": "Register"
};

const zh = {
  "home": "首页",
  "products": "产品",
  "solutions": "解决方案",
  "projects": "项目",
  "news": "新闻",
  "contact": "联系",
  "search_placeholder": "搜索材料...",
  "consult_now": "立即咨询",
  "popular": "热门:",
  "add_to_quote": "加入报价",
  "your_problem": "从您的问题开始",
  "all_products": "所有产品",
  "search_results_for": "搜索结果:",
  "cart": "购物车",
  "checkout": "结账",
  "admin_login": "管理员登录",
  "customer_login": "客户登录",
  "register": "注册"
};

const dictionaries = { VN: vi, EN: en, ZH: zh };

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('VN');

  useEffect(() => {
    const saved = localStorage.getItem('lang') as Lang;
    if (saved && (saved === 'VN' || saved === 'EN' || saved === 'ZH')) {
      setLang(saved);
    } else {
      // Try reading from cookie
      const match = document.cookie.match(new RegExp('(^| )NEXT_LOCALE=([^;]+)'));
      if (match && match[2]) {
        setLang(match[2] as Lang);
      }
    }
  }, []);

  const handleSetLang = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('lang', newLang);
  };

  const t = (key: string) => {
    // @ts-ignore
    return dictionaries[lang][key] || key;
  };

  const formatPrice = (price: number | string) => {
    if (price === 'Liên hệ' || price === 'Contact' || price === '联系') {
      return lang === 'EN' ? 'Contact' : lang === 'ZH' ? '联系' : 'Liên hệ';
    }
    const numPrice = Number(price);
    if (isNaN(numPrice)) return String(price);
    
    if (lang === 'EN') {
      return `$${(numPrice / 25400).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (lang === 'ZH') {
      return `¥${(numPrice / 3500).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${numPrice.toLocaleString('vi-VN', { maximumFractionDigits: 0 })} đ`;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang: handleSetLang, t, formatPrice }}>
      {children}
    </I18nContext.Provider>
  );
}

const fallbackI18n: I18nContextType = {
  lang: 'VN',
  setLang: () => {},
  t: (key: string) => vi[key as keyof typeof vi] ?? key,
  formatPrice: (price) => {
    if (price === 'Liên hệ') return 'Liên hệ';
    const n = Number(price);
    if (isNaN(n)) return String(price);
    return `${n.toLocaleString('vi-VN')} đ`;
  },
};

export function useI18n() {
  const context = useContext(I18nContext);
  return context ?? fallbackI18n;
}
