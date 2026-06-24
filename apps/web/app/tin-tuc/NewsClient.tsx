"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, User, ArrowRight } from 'lucide-react';

export default function NewsClient({ 
  initialArticles, 
  categories: dbCategories = [] 
}: { 
  initialArticles: any[]; 
  categories?: any[];
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categoriesList = [
    { id: 'all', name: 'Tất cả bài viết' },
    ...(dbCategories && dbCategories.length > 0
      ? dbCategories.map((cat) => ({ id: cat.slug, name: cat.name }))
      : [
          { id: 'ky-thuat-cach-am', name: 'Kiến thức Cách âm' },
          { id: 'vat-lieu-cach-nhiet', name: 'Giải pháp Cách nhiệt' },
          { id: 'thi-cong-thuc-te', name: 'Thi công thực tế' },
          { id: 'tu-van-giai-phap', name: 'Tư vấn giải pháp' }
        ])
  ];

  // Filter logic
  const filteredArticles = initialArticles.filter((article) => {
    // Category filter
    if (activeCategory !== 'all') {
      const categorySlug = article.category?.slug;
      const categoryName = article.category?.name || '';
      
      if (categorySlug !== activeCategory) {
        // Fallback to fuzzy case-insensitive matching for robust UX
        const lowerName = categoryName.toLowerCase();
        const lowerActive = activeCategory.toLowerCase();
        
        const isMatch = lowerName.includes(lowerActive) ||
          (activeCategory === 'ky-thuat-cach-am' && lowerName.includes('cách âm')) ||
          (activeCategory === 'vat-lieu-cach-nhiet' && lowerName.includes('cách nhiệt')) ||
          (activeCategory === 'Cách âm' && lowerName.includes('cách âm')) ||
          (activeCategory === 'Cách nhiệt' && lowerName.includes('cách nhiệt'));

        if (!isMatch) {
          return false;
        }
      }
    }
    // Search filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const titleMatch = article.title?.toLowerCase().includes(q);
      const contentMatch = article.content?.toLowerCase().includes(q);
      if (!titleMatch && !contentMatch) {
        return false;
      }
    }
    return true;
  });

  return (
    <>
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-12">
        <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto hide-scrollbar">
          {categoriesList.map(cat => (
            <button 
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                activeCategory === cat.id 
                  ? 'bg-brand-green text-white' 
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-brand-green hover:text-brand-green'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
        
        <div className="w-full md:w-64 relative">
          <input 
            type="text" 
            placeholder="Tìm kiếm bài viết..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green bg-white shadow-sm pr-10" 
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-20 text-center shadow-sm">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Không tìm thấy bài viết nào</h3>
          <p className="text-slate-500">Vui lòng thử tìm kiếm với từ khóa khác hoặc chọn danh mục khác.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredArticles.map((article: any, index: number) => {
            const fallbackImages = [
              'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop'
            ];
            let imgUrl = fallbackImages[index % 3];
            if (article.imageUrl) {
              imgUrl = article.imageUrl;
            } else if (article.coverImage) {
              imgUrl = article.coverImage;
            } else if (article.images) {
              try {
                const parsed = typeof article.images === 'string' ? JSON.parse(article.images) : article.images;
                if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]) {
                  imgUrl = parsed[0];
                }
              } catch (e) {}
            }

            // Fix Invalid Date issue
            let formattedDate = 'Đang cập nhật';
            if (article.createdAt) {
              try {
                const d = new Date(article.createdAt);
                if (!isNaN(d.getTime())) {
                  formattedDate = d.toLocaleDateString('vi-VN');
                }
              } catch (e) {}
            } else {
              formattedDate = new Date().toLocaleDateString('vi-VN'); // Fallback to today if mock data has no date
            }

            return (
              <article key={article.id} className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-brand-green/10 transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1">
                <Link href={`/tin-tuc/${article.slug}`} className="block relative h-60 w-full overflow-hidden">
                  <Image 
                    src={imgUrl}
                    alt={article.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-sm text-brand-green text-xs font-black uppercase px-3 py-1.5 rounded-lg shadow-sm">
                      {article.category?.name || 'Kiến thức ngành'}
                    </span>
                  </div>
                </Link>
                
                <div className="p-6 md:p-8 flex flex-col flex-grow">
                  <div className="flex items-center gap-4 mb-4 text-xs font-medium text-slate-500">
                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {formattedDate}</span>
                    <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> Ban Biên Tập</span>
                  </div>
                  
                  <Link href={`/tin-tuc/${article.slug}`}>
                    <h3 className="text-xl font-bold text-slate-900 mb-3 line-clamp-2 group-hover:text-brand-green transition-colors leading-tight">
                      {article.title}
                    </h3>
                  </Link>
                  
                  <div className="text-slate-600 text-sm leading-relaxed line-clamp-3 mb-6 flex-grow" 
                       dangerouslySetInnerHTML={{ __html: article.content }} />
                       
                  <div className="pt-4 border-t border-slate-100 mt-auto">
                    <Link href={`/tin-tuc/${article.slug}`} className="inline-flex items-center text-sm font-bold text-brand-green group-hover:text-brand-green-hover transition-colors">
                      Đọc chi tiết <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </>
  );
}
