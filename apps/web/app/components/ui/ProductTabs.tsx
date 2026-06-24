"use client";

import React, { useState } from 'react';
import { FileText, Settings, Star, MessageSquare } from 'lucide-react';
import Link from 'next/link';

interface ProductTabsProps {
  description: string;
  attributes: Record<string, any>;
  reviews: any[];
  reviewCount: number;
  avgRating: number;
  productName: string;
  categoryName?: string;
  headings: { text: string; id: string }[];
}

export default function ProductTabs({
  description,
  attributes,
  reviews,
  reviewCount,
  avgRating,
  productName,
  categoryName,
  headings
}: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');

  // Strip HTML for TOC if needed
  const stripHtml = (htmlStr: string) => {
    if (!htmlStr) return '';
    return htmlStr.replace(/<[^>]*>/g, '').trim();
  };

  const renderAttributeValue = (val: any): string => {
    if (val == null) return '';
    if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (Array.isArray(val)) return val.map(renderAttributeValue).filter(Boolean).join(', ');
    if (typeof val === 'object') {
      if ('values' in val && Array.isArray((val as any).values)) {
        return (val as any).values.map(renderAttributeValue).filter(Boolean).join(', ');
      }
      // Safely extract name/value — avoid String(object) producing "[object Object]"
      const n = (val as any).name;
      if (typeof n === 'string' || typeof n === 'number') return String(n);
      const v = (val as any).value;
      if (typeof v === 'string' || typeof v === 'number') return String(v);
      return '';
    }
    return '';
  };

  // Normalize: array OR object with numeric keys {0:...,1:...} → treat as array
  const attrArray: any[] | null = Array.isArray(attributes)
    ? attributes
    : (attributes && typeof attributes === 'object' &&
       Object.keys(attributes).length > 0 &&
       Object.keys(attributes).every(k => /^\d+$/.test(k)))
      ? Object.values(attributes)
      : null;

  const attributeRows = attrArray
    ? attrArray
        .filter((attr) => attr && typeof attr === 'object')
        .flatMap((attr: any) => {
          const attrName = typeof attr.name === 'string' ? attr.name : '';
          if (!attrName) return [];
          const values = Array.isArray(attr.values) ? attr.values : [];
          const valueText = values.length > 0
            ? values.slice(0, 6).map(renderAttributeValue).filter(Boolean).join(', ')
            : renderAttributeValue(attr.value ?? '');
          if (!valueText) return [];
          return [{ key: attrName, value: valueText }];
        })
    : Object.entries(attributes || {})
        .filter(([key]) => key.toLowerCase() !== 'unit' && key.toLowerCase() !== 'images')
        .map(([key, val]) => ({ key, value: renderAttributeValue(val) }))
        .filter((row) => row.value);

  return (
    <div className="mt-12 bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200/50 dark:border-slate-800 overflow-hidden">
      {/* Tabs Headers */}
      <div className="flex border-b border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/50 overflow-x-auto">
        <button
          onClick={() => setActiveTab('desc')}
          className={`flex items-center gap-2 px-8 py-5 text-sm font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'desc'
              ? 'border-brand-green text-brand-green bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
          }`}
        >
          <FileText className="w-4 h-4" />
          Mô tả chi tiết
        </button>
        <button
          onClick={() => setActiveTab('specs')}
          className={`flex items-center gap-2 px-8 py-5 text-sm font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'specs'
              ? 'border-brand-green text-brand-green bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
          }`}
        >
          <Settings className="w-4 h-4" />
          Thông số kỹ thuật
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`flex items-center gap-2 px-8 py-5 text-sm font-bold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'reviews'
              ? 'border-brand-green text-brand-green bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
          }`}
        >
          <Star className="w-4 h-4" />
          Đánh giá ({reviewCount || 0})
        </button>
      </div>

      {/* Tabs Content */}
      <div className="p-8 lg:p-12">
        {/* Tab 1: Description */}
        {activeTab === 'desc' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Table of Contents */}
            {headings.length > 0 && (
              <div className="p-6 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 max-w-xl shadow-sm">
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-200/55 dark:border-slate-700/55 pb-2">
                  Mục lục chi tiết bài viết
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {headings.map((h, idx) => (
                    <li key={h.id} className="flex gap-2">
                      <span className="text-brand-green font-bold shrink-0">{idx + 1}.</span>
                      <a href={`#${h.id}`} className="text-slate-600 dark:text-slate-350 hover:text-brand-green dark:hover:text-emerald-400 hover:underline font-semibold transition-colors">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div
              className="prose prose-lg prose-slate dark:prose-invert max-w-none prose-headings:font-heading prose-headings:text-slate-900 dark:prose-headings:text-white prose-a:text-brand-green leading-relaxed"
              dangerouslySetInnerHTML={{ __html: description || '<p>Đang cập nhật thông tin chi tiết...</p>' }}
            />

            <div className="flex flex-wrap gap-2 pt-6 border-t border-slate-100 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mr-2 flex items-center">Tags:</span>
              {['Vật liệu cách âm', 'Remak', categoryName || 'Cách âm', 'Vật liệu xây dựng'].map(tag => (
                <Link key={tag} href={`/tim-kiem?q=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-brand-green/10 dark:hover:bg-brand-green/20 text-slate-600 dark:text-slate-350 hover:text-brand-green rounded-full text-xs font-medium transition-colors border border-slate-200 dark:border-slate-700 hover:border-brand-green/30">
                  #{tag}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Specs & Additional Info */}
        {activeTab === 'specs' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wide">
              Thông tin bổ sung / Kỹ thuật
            </h3>
            
            {attributeRows.length > 0 ? (
              <div className="overflow-hidden border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl bg-white dark:bg-slate-900 shadow-sm">
                <table className="w-full text-sm text-left border-collapse">
                  <tbody>
                    {attributeRows.map((row, idx) => (
                      <tr 
                        key={`${row.key}-${idx}`} 
                        className={`${idx % 2 === 0 ? 'bg-slate-50/50 dark:bg-slate-900/10' : 'bg-white dark:bg-slate-900'} border-b border-slate-150/60 dark:border-slate-800 last:border-0`}
                      >
                        <td className="px-5 py-4 font-bold text-slate-500 dark:text-slate-400 w-2/5 border-r border-slate-150/60 dark:border-slate-800">{row.key}</td>
                        <td className="px-5 py-4 text-slate-800 dark:text-slate-200 font-semibold">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-500 dark:text-slate-400">Sản phẩm này chưa được cập nhật thông số kỹ thuật chi tiết. Vui lòng liên hệ hotline của Remak để nhận tư vấn đầy đủ nhất.</p>
            )}
          </div>
        )}

        {/* Tab 3: Reviews */}
        {activeTab === 'reviews' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              Đánh giá từ khách hàng về {productName}
            </h3>

            {reviewCount > 0 ? (
              <div className="grid md:grid-cols-3 gap-8 pb-8 border-b border-slate-100 dark:border-slate-800">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl flex flex-col items-center justify-center border border-slate-200/60 dark:border-slate-800">
                  <div className="text-5xl font-black text-slate-900 dark:text-white mb-2">{avgRating.toFixed(1)}</div>
                  <div className="flex text-yellow-400 mb-2">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-5 h-5 ${s <= Math.round(avgRating) ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} />
                    ))}
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">Dựa trên {reviewCount} đánh giá</div>
                </div>

                <div className="md:col-span-2 space-y-3">
                  {[5, 4, 3, 2, 1].map(star => {
                    const count = reviews?.filter((r: any) => Math.round(r.rating) === star).length ?? 0;
                    const pct = reviewCount > 0 ? (count / reviewCount) * 105 : 0;
                    return (
                      <div key={star} className="flex items-center text-sm">
                        <span className="w-12 text-slate-600 dark:text-slate-400 font-semibold">{star} Sao</span>
                        <div className="flex-1 h-3 mx-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-8 text-right text-slate-500 dark:text-slate-400">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-slate-500 dark:text-slate-400">Chưa có đánh giá nào cho sản phẩm này. Hãy mua hàng và để lại nhận xét đầu tiên!</p>
            )}

            {reviews?.length > 0 && (
              <div className="space-y-6">
                {reviews.slice(0, 5).map((review: any) => (
                  <div key={review.id} className="p-6 border border-slate-150 dark:border-slate-800 rounded-2xl hover:shadow-md transition-shadow bg-white dark:bg-slate-800/50">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-brand-green/10 text-brand-green rounded-full flex items-center justify-center font-bold uppercase">
                          {(review.reviewerName || 'K').charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{review.reviewerName || 'Khách hàng'}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Đã mua hàng tại Remak</div>
                        </div>
                      </div>
                      <div className="flex text-yellow-400 text-sm">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-750 dark:text-slate-300 leading-relaxed text-sm">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
            
            {/* Write a review card */}
            <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-6 border border-dashed border-slate-250 dark:border-slate-800">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">Để lại nhận xét của bạn</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Đánh giá của bạn sẽ giúp chúng tôi hoàn thiện dịch vụ và sản phẩm tốt hơn.</p>
              <button className="px-5 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold uppercase rounded-xl transition-all shadow-sm">
                Viết đánh giá thực tế
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
