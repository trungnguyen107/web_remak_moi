"use client";

import { Puck } from "@measured/puck";
import "@measured/puck/puck.css";
import { config } from "./config";
import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export default function LiveEditor({ initialData, products, flashSaleProducts = [], token, pageSlug }: { initialData: any, products: any[], flashSaleProducts?: any[], token: string, pageSlug?: string }) {
  useEffect(() => {
    const handleLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (anchor) {
        e.preventDefault();
        // Do NOT stopPropagation — it would block Puck's own UI events in capture phase
      }
    };
    document.addEventListener('click', handleLinkClick, true);
    return () => {
      document.removeEventListener('click', handleLinkClick, true);
    };
  }, []);
  // Override ProductGrid & FlashSaleBlock to inject real products
  const frontendConfig = {
    ...config,
    components: {
      ...config.components,
      ProductGrid: {
        ...config.components.ProductGrid,
        render: (props: any) => {
          // Temporarily attach products to props to render correctly inside the builder canvas
          return config.components.ProductGrid.render({ ...props, _products: products } as any);
        }
      },
      FlashSaleBlock: {
        ...config.components.FlashSaleBlock,
        render: (props: any) => {
          // Temporarily attach flash sale products to props to render correctly inside the builder canvas
          return config.components.FlashSaleBlock.render({ ...props, _products: flashSaleProducts } as any);
        }
      }
    }
  };

  const getToken = async (): Promise<string> => {
    // Always fetch fresh token to avoid using an expired one
    try {
      const r = await fetch('/api/admin-token');
      if (r.ok) return (await r.json()).token ?? token;
    } catch {}
    return token;
  };

  const save = async (data: any) => {
    try {
      const freshToken = await getToken();
      if (pageSlug) {
        const res = await fetch(`${API_BASE}/pages/${pageSlug}/builder`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` },
          body: JSON.stringify({ data }),
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody?.message || `Lỗi server: HTTP ${res.status}`);
        }
        alert('Đã lưu trang thành công!');
        window.location.href = pageSlug === 'home' ? '/' : `/${pageSlug}`;
      } else {
        const res = await fetch(`${API_BASE}/settings`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` },
          body: JSON.stringify({ home_builder_data: JSON.stringify(data) }),
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody?.message || `Lỗi server: HTTP ${res.status}`);
        }
        alert('Đã lưu giao diện Trang chủ thành công!');
        window.location.href = '/';
      }
    } catch (e: any) {
      alert('Lỗi khi lưu: ' + (e?.message || 'Unknown error'));
    }
  };

  const cancel = () => {
    if (pageSlug) {
      window.location.href = pageSlug === 'home' ? '/' : `/${pageSlug}`;
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-white">
      {/* Editor Top Bar */}
      <div className="h-14 bg-slate-900 text-white flex items-center justify-between px-4">
        <div className="font-bold tracking-widest text-brand-green">REMAK VISUAL BUILDER</div>
        <div className="flex items-center gap-4">
          <button onClick={cancel} className="text-slate-300 hover:text-white flex items-center gap-1 text-sm"><X className="w-4 h-4"/> Thoát</button>
        </div>
      </div>
      
      <div className="h-[calc(100vh-56px)] overflow-hidden">
        <Puck
          config={frontendConfig as any}
          data={initialData}
          onPublish={save}
          iframe={{ enabled: false }}
          viewports={[
            { width: 360, height: 740, label: "Mobile (360px)" },
            { width: 768, height: 1024, label: "Tablet (768px)" },
            { width: 1280, height: 800, label: "Desktop (1280px)" }
          ]}
        />
      </div>
    </div>
  );
}
