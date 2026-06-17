"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Edit, Trash2, Folder, Loader2 } from 'lucide-react';
import RichTextEditor from '../../../components/admin/RichTextEditor';

// Mock data for categories to show the UI
const MOCK_CATEGORIES = [
  { id: 1, name: 'Kiến thức cách âm', type: 'article', slug: 'kien-thuc-cach-am', desc: '<p>Chuyên mục về cách âm</p>' },
  { id: 2, name: 'Bông khoáng xốp', type: 'product', slug: 'bong-khoang-xop', desc: '<p>Các sản phẩm bông khoáng</p>' },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState(MOCK_CATEGORIES);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCat, setCurrentCat] = useState<any>(null);

  const handleEdit = (c: any) => {
    setCurrentCat(c);
    setIsEditing(true);
  };

  const handleNew = () => {
    setCurrentCat({ id: Date.now(), name: '', type: 'product', slug: '', desc: '' });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (categories.find(c => c.id === currentCat.id)) {
      setCategories(categories.map(c => c.id === currentCat.id ? currentCat : c));
    } else {
      setCategories([...categories, currentCat]);
    }
    setIsEditing(false);
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Danh mục (Categories)</h1>
          <p className="text-sm text-slate-500 mt-1">Quản lý danh mục Sản phẩm và Bài viết</p>
        </div>
        {!isEditing && (
          <button onClick={handleNew} className="bg-brand-green hover:bg-brand-green-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-sm">
            <Plus className="w-4 h-4"/>
            Thêm danh mục mới
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <h2 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">
            {currentCat.name ? 'Sửa danh mục' : 'Thêm danh mục'}
          </h2>
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Tên danh mục *</label>
                <input type="text" value={currentCat.name} onChange={e => setCurrentCat({...currentCat, name: e.target.value})} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Đường dẫn (Slug)</label>
                <input type="text" value={currentCat.slug} onChange={e => setCurrentCat({...currentCat, slug: e.target.value})} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none font-mono" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700">Loại danh mục</label>
              <select value={currentCat.type} onChange={e => setCurrentCat({...currentCat, type: e.target.value})} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                <option value="product">Sản phẩm (WooCommerce)</option>
                <option value="article">Bài viết (Blog)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-700">Mô tả danh mục (Hỗ trợ định dạng)</label>
              <RichTextEditor 
                value={currentCat.desc || ''} 
                onChange={v => setCurrentCat({...currentCat, desc: v})} 
                placeholder="Nhập mô tả chi tiết cho danh mục này..." 
              />
            </div>
            
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button onClick={() => setIsEditing(false)} className="px-5 py-2.5 border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition-colors">
                Hủy bỏ
              </button>
              <button onClick={handleSave} className="px-5 py-2.5 bg-brand-green text-white rounded-lg font-bold hover:bg-brand-green-hover transition-colors shadow-sm">
                Lưu danh mục
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
                <th className="p-4 font-semibold">Tên danh mục</th>
                <th className="p-4 font-semibold">Mô tả</th>
                <th className="p-4 font-semibold">Loại</th>
                <th className="p-4 font-semibold w-24 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((c: any) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-4">
                    <div className="font-semibold text-slate-800">{c.name}</div>
                    <div className="text-xs text-slate-400 font-mono mt-0.5">{c.slug}</div>
                  </td>
                  <td className="p-4 text-sm text-slate-500">
                    {c.desc ? <span className="italic">Có mô tả</span> : '-'}
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-md ${c.type === 'product' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                      {c.type === 'product' ? 'Sản phẩm' : 'Bài viết'}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"><Edit className="w-4 h-4"/></button>
                      <button className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 className="w-4 h-4"/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
