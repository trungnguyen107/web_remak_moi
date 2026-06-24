"use client";

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Loader2, RefreshCw } from 'lucide-react';
import RichTextEditor from '../../../components/admin/RichTextEditor';
import {
  getAdminCategories, createCategoryAction,
  updateCategoryAction, deleteCategoryAction,
} from '../../../actions/auth';

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim().replace(/\s+/g, '-');
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [currentCat, setCurrentCat] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    const r = await getAdminCategories();
    setCategories(r.categories ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleEdit = (c: any) => {
    setCurrentCat({ ...c, desc: c.description ?? '' });
    setSaveError('');
    setIsEditing(true);
  };

  const handleNew = () => {
    setCurrentCat({ id: null, name: '', type: 'product', slug: '', desc: '' });
    setSaveError('');
    setIsEditing(true);
  };

  const handleNameChange = (name: string) => {
    setCurrentCat((prev: any) => ({
      ...prev,
      name,
      slug: prev.slug || slugify(name),
    }));
  };

  const handleSave = async () => {
    if (!currentCat.name.trim() || !currentCat.slug.trim()) {
      setSaveError('Tên và slug không được để trống');
      return;
    }
    setSaving(true); setSaveError('');
    const payload = { name: currentCat.name, slug: currentCat.slug, type: currentCat.type, description: currentCat.desc };
    let res;
    if (currentCat.id) {
      res = await updateCategoryAction(currentCat.id, payload);
    } else {
      res = await createCategoryAction(payload);
    }
    setSaving(false);
    if (!res.success) { setSaveError(res.error || 'Lỗi lưu danh mục'); return; }
    setIsEditing(false);
    load();
  };

  const handleDelete = async (c: any) => {
    if (!confirm(`Xóa danh mục "${c.name}"? Sản phẩm trong danh mục sẽ không bị xóa.`)) return;
    setDeletingId(c.id);
    const res = await deleteCategoryAction(c.id);
    setDeletingId(null);
    if (!res.success) { alert(res.error || 'Lỗi xóa danh mục'); return; }
    setCategories(prev => prev.filter(x => x.id !== c.id));
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Danh mục (Categories)</h1>
          <p className="text-sm text-slate-500 mt-1">Quản lý danh mục Sản phẩm và Bài viết</p>
        </div>
        {!isEditing && (
          <div className="flex gap-2">
            <button onClick={load} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}/>
            </button>
            <button onClick={handleNew} className="bg-brand-green hover:bg-brand-green-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-sm">
              <Plus className="w-4 h-4"/> Thêm danh mục mới
            </button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <h2 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">
            {currentCat.id ? 'Sửa danh mục' : 'Thêm danh mục'}
          </h2>
          {saveError && <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">{saveError}</div>}
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Tên danh mục *</label>
                <input
                  type="text" value={currentCat.name}
                  onChange={e => handleNameChange(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700">Đường dẫn (Slug) *</label>
                <input
                  type="text" value={currentCat.slug}
                  onChange={e => setCurrentCat({...currentCat, slug: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-slate-700">Loại danh mục</label>
              <select value={currentCat.type} onChange={e => setCurrentCat({...currentCat, type: e.target.value})}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                <option value="product">Sản phẩm</option>
                <option value="article">Bài viết (Blog)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-700">Mô tả danh mục</label>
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
              <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-brand-green text-white rounded-lg font-bold hover:bg-brand-green-hover transition-colors shadow-sm disabled:opacity-60 flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin"/>}
                {saving ? 'Đang lưu...' : 'Lưu danh mục'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2"/>
              <p className="text-sm">Đang tải...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
                  <th className="p-4 font-semibold">Tên danh mục</th>
                  <th className="p-4 font-semibold">Slug</th>
                  <th className="p-4 font-semibold">Loại</th>
                  <th className="p-4 font-semibold text-center">SP</th>
                  <th className="p-4 font-semibold w-28 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.length === 0 && (
                  <tr><td colSpan={5} className="py-12 text-center text-slate-400 text-sm">Chưa có danh mục nào.</td></tr>
                )}
                {categories.map((c: any) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">{c.name}</div>
                      {!c.isActive && <span className="text-xs text-red-500">(Đã ẩn)</span>}
                    </td>
                    <td className="p-4 text-xs text-slate-400 font-mono">{c.slug}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-md ${c.type === 'article' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                        {c.type === 'article' ? 'Bài viết' : 'Sản phẩm'}
                      </span>
                    </td>
                    <td className="p-4 text-center text-sm text-slate-600">{c.productCount ?? 0}</td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                          <Edit className="w-4 h-4"/>
                        </button>
                        <button
                          onClick={() => handleDelete(c)}
                          disabled={deletingId === c.id}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-40"
                        >
                          {deletingId === c.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Trash2 className="w-4 h-4"/>}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
