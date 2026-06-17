"use client";

import { Puck } from "@measured/puck";
import "@measured/puck/puck.css";
import { config } from "./config";
import { useState } from "react";
import { X, Check } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export default function LiveEditor({ initialData, products, token, pageSlug }: { initialData: any, products: any[], token: string, pageSlug?: string }) {
  // Override ProductGrid to inject real products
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
      }
    }
  };

  const save = async (data: any) => {
    try {
      if (pageSlug) {
        await fetch(`${API_BASE}/pages/${pageSlug}/builder`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ data }),
        });
        alert('Đã lưu trang thành công!');
        window.location.href = `/${pageSlug}`;
      } else {
        await fetch(`${API_BASE}/settings`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ home_builder_data: JSON.stringify(data) }),
        });
        alert('Đã lưu giao diện Trang chủ thành công!');
        window.location.href = '/';
      }
    } catch (e) {
      alert('Lỗi khi lưu giao diện');
    }
  };

  const cancel = () => {
    if (pageSlug) {
      window.location.href = `/${pageSlug}`;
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
        />
      </div>
    </div>
  );
}
