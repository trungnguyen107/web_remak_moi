"use client";

import { useState, useEffect } from "react";
import { 
  Plus, Edit2, Trash2, Settings, Loader2, AlertCircle, 
  CheckCircle2, X, ArrowUp, ArrowDown, ListFilter
} from "lucide-react";
import { PREDEFINED_ATTRIBUTES } from "../attributes";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim().replace(/\s+/g, '-');
  }

interface Attribute {
  name: string;
  slug: string;
  orderBy?: string;
  values: string[];
}

export default function AttributesPage() {
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [orderBy, setOrderBy] = useState('Tuỳ chỉnh sắp xếp');
  const [valuesInput, setValuesInput] = useState('');

  // Terms Config Modal State
  const [activeTermsConfig, setActiveTermsConfig] = useState<number | null>(null);
  const [newValueTerm, setNewValueTerm] = useState('');

  useEffect(() => {
    fetchAttributes();
  }, []);

  const fetchAttributes = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/settings`);
      const data = await res.json();
      if (data.product_attributes) {
        try {
          const parsed = JSON.parse(data.product_attributes);
          if (Array.isArray(parsed)) {
            setAttributes(parsed.map(a => ({
              ...a,
              orderBy: a.orderBy || 'Tuỳ chỉnh sắp xếp'
            })));
            setLoading(false);
            return;
          }
        } catch {}
      }
      
      // Fallback/Init with Predefined Attributes
      const initialAttrs = PREDEFINED_ATTRIBUTES.map(a => ({
        name: a.name,
        slug: a.slug,
        orderBy: 'Tuỳ chỉnh sắp xếp',
        values: a.values
      }));
      setAttributes(initialAttrs);
      // Save it immediately to DB
      await saveAttributesToDB(initialAttrs);
    } catch {
      // Offline fallback
      setAttributes(PREDEFINED_ATTRIBUTES.map(a => ({
        name: a.name,
        slug: a.slug,
        orderBy: 'Tuỳ chỉnh sắp xếp',
        values: a.values
      })));
    } finally {
      setLoading(false);
    }
  };

  const saveAttributesToDB = async (list: Attribute[]) => {
    setSaving(true);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          product_attributes: JSON.stringify(list)
        })
      });
      if (!res.ok) throw new Error("Lỗi khi lưu thuộc tính lên máy chủ");
      setMsg({ type: 'success', text: 'Đã lưu danh sách thuộc tính thành công!' });
      setTimeout(() => setMsg(null), 3000);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Có lỗi xảy ra' });
    } finally {
      setSaving(false);
    }
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing) {
      setSlug(slugify(val));
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditIndex(null);
    setName('');
    setSlug('');
    setOrderBy('Tuỳ chỉnh sắp xếp');
    setValuesInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const finalSlug = slug.trim() || slugify(name);
    const finalValues = valuesInput
      .split(',')
      .map(v => v.trim())
      .filter(Boolean);

    let updatedList = [...attributes];

    if (isEditing && editIndex !== null) {
      // Edit mode
      updatedList[editIndex] = {
        name: name.trim(),
        slug: finalSlug,
        orderBy,
        values: finalValues.length > 0 ? finalValues : updatedList[editIndex].values
      };
    } else {
      // Add mode
      // Check duplicate slug
      if (attributes.some(a => a.slug === finalSlug)) {
        setMsg({ type: 'error', text: 'Đường dẫn tĩnh (Slug) đã tồn tại!' });
        return;
      }

      updatedList.push({
        name: name.trim(),
        slug: finalSlug,
        orderBy,
        values: finalValues
      });
    }

    setAttributes(updatedList);
    await saveAttributesToDB(updatedList);
    resetForm();
  };

  const startEdit = (idx: number) => {
    const attr = attributes[idx];
    setIsEditing(true);
    setEditIndex(idx);
    setName(attr.name);
    setSlug(attr.slug);
    setOrderBy(attr.orderBy || 'Tuỳ chỉnh sắp xếp');
    setValuesInput(attr.values.join(', '));
  };

  const handleDelete = async (idx: number) => {
    if (!confirm("Bạn có chắc chắn muốn xoá thuộc tính này không?")) return;
    const updatedList = attributes.filter((_, i) => i !== idx);
    setAttributes(updatedList);
    await saveAttributesToDB(updatedList);
  };

  // Terms (Values) Management Handlers
  const addTerm = () => {
    if (activeTermsConfig === null || !newValueTerm.trim()) return;
    const term = newValueTerm.trim();
    const updatedList = [...attributes];
    const target = updatedList[activeTermsConfig];
    
    if (target.values.includes(term)) {
      alert("Giá trị này đã tồn tại!");
      return;
    }

    target.values.push(term);
    setAttributes(updatedList);
    setNewValueTerm('');
  };

  const removeTerm = (termIdx: number) => {
    if (activeTermsConfig === null) return;
    const updatedList = [...attributes];
    const target = updatedList[activeTermsConfig];
    target.values.splice(termIdx, 1);
    setAttributes(updatedList);
  };

  const moveTerm = (termIdx: number, direction: 'up' | 'down') => {
    if (activeTermsConfig === null) return;
    const updatedList = [...attributes];
    const target = updatedList[activeTermsConfig];
    const nextIdx = direction === 'up' ? termIdx - 1 : termIdx + 1;
    
    if (nextIdx < 0 || nextIdx >= target.values.length) return;
    
    // Swap values
    [target.values[termIdx], target.values[nextIdx]] = [target.values[nextIdx], target.values[termIdx]];
    setAttributes(updatedList);
  };

  const saveTermsConfig = async () => {
    await saveAttributesToDB(attributes);
    setActiveTermsConfig(null);
  };

  if (loading) return <div className="p-10 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-400"/></div>;

  return (
    <div className="max-w-6xl mx-auto pb-20 relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Thuộc tính Sản phẩm</h1>
          <p className="text-sm text-slate-500 mt-1">Cấu hình thuộc tính toàn cục dùng để sinh các biến thể sản phẩm</p>
        </div>
      </div>

      {msg && (
        <div className={`p-4 mb-6 rounded-lg flex items-center gap-2 text-sm font-medium ${
          msg.type === 'success' 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: Add/Edit Attribute Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-1">
          <h2 className="text-md font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Settings className="w-4 h-4 text-emerald-500" />
            {isEditing ? "Chỉnh sửa thuộc tính" : "Thêm thuộc tính mới"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tên thuộc tính *</label>
              <input 
                type="text" 
                required
                value={name} 
                onChange={e => handleNameChange(e.target.value)}
                placeholder="VD: Chiều cao nan (mm)"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              />
              <p className="text-[10px] text-slate-400 mt-1">Tên thuộc tính hiển thị ở ngoài website.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Đường dẫn tĩnh (Slug)</label>
              <input 
                type="text" 
                value={slug} 
                onChange={e => setSlug(e.target.value)}
                placeholder="VD: chieu-cao-nan-mm"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-mono"
              />
              <p className="text-[10px] text-slate-400 mt-1">Định danh duy nhất, viết thường không dấu cách.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Sắp xếp theo</label>
              <select 
                value={orderBy} 
                onChange={e => setOrderBy(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
              >
                <option value="Tuỳ chỉnh sắp xếp">Tuỳ chỉnh sắp xếp (Custom)</option>
                <option value="Tên">Tên (Alphabetical)</option>
                <option value="Tên (số)">Tên (số) (Numeric)</option>
                <option value="ID thuộc tính">ID thuộc tính (ID)</option>
              </select>
              <p className="text-[10px] text-slate-400 mt-1">Thứ tự sắp xếp của các chủng loại ở trang chi tiết sản phẩm.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Các chủng loại (Giá trị)</label>
              <textarea 
                rows={4}
                value={valuesInput} 
                onChange={e => setValuesInput(e.target.value)}
                placeholder="Nhập các giá trị cách nhau bằng dấu phẩy. VD: 100, 50, 80"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              />
              <p className="text-[10px] text-slate-400 mt-1">Nhập các thẻ giá trị ngăn cách bằng dấu phẩy `,`.</p>
            </div>

            <div className="flex gap-2 pt-2">
              <button 
                type="submit" 
                disabled={saving}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold py-2 rounded shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Plus className="w-4 h-4" />}
                {isEditing ? "Cập nhật" : "Thêm thuộc tính"}
              </button>
              {isEditing && (
                <button 
                  type="button" 
                  onClick={resetForm}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-600 text-sm font-bold rounded transition-colors cursor-pointer"
                >
                  Hủy
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: WooCommerce-style Attributes List Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden lg:col-span-2">
          <table className="w-full text-left border-collapse table-fixed">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="p-4 w-1/4">Tên</th>
                <th className="p-4 w-1/4">Đường dẫn tĩnh</th>
                <th className="p-4 w-1/5">Sắp xếp theo</th>
                <th className="p-4 w-3/10">Tên chủng loại</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {attributes.map((attr, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                  {/* Name column with action buttons on hover */}
                  <td className="p-4 align-top">
                    <div className="font-bold text-slate-800">{attr.name}</div>
                    
                    {/* Action Links */}
                    <div className="mt-2 flex items-center gap-2 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => startEdit(idx)}
                        className="text-indigo-600 hover:text-indigo-500 flex items-center gap-0.5 cursor-pointer"
                      >
                        Chỉnh sửa
                      </button>
                      <span className="text-slate-300">|</span>
                      <button 
                        onClick={() => handleDelete(idx)}
                        className="text-red-600 hover:text-red-500 flex items-center gap-0.5 cursor-pointer"
                      >
                        Xoá
                      </button>
                      <span className="text-slate-300">|</span>
                      <button 
                        onClick={() => setActiveTermsConfig(idx)}
                        className="text-emerald-600 hover:text-emerald-500 flex items-center gap-0.5 cursor-pointer text-left"
                      >
                        Cấu hình chủng loại
                      </button>
                    </div>
                  </td>

                  {/* Slug column */}
                  <td className="p-4 align-top text-slate-500 font-mono text-xs">
                    {attr.slug}
                  </td>

                  {/* OrderBy column */}
                  <td className="p-4 align-top text-slate-600">
                    {attr.orderBy || 'Tuỳ chỉnh sắp xếp'}
                  </td>

                  {/* Values (Chủng loại) column */}
                  <td className="p-4 align-top">
                    <div className="flex flex-wrap gap-1">
                      {attr.values.slice(0, 15).map((val, i) => (
                        <span 
                          key={i} 
                          className="bg-slate-100 text-slate-600 border border-slate-200/50 text-[10px] px-1.5 py-0.5 rounded font-medium"
                        >
                          {val}
                        </span>
                      ))}
                      {attr.values.length > 15 && (
                        <span className="bg-slate-200 text-slate-700 text-[10px] px-1.5 py-0.5 rounded font-bold">
                          + {attr.values.length - 15} nữa
                        </span>
                      )}
                      {attr.values.length === 0 && (
                        <span className="text-slate-400 italic text-xs">Không có giá trị nào</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {attributes.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400 italic">
                    Chưa có thuộc tính nào được cấu hình
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Modal Cấu hình chủng loại sản phẩm */}
      {activeTermsConfig !== null && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[85vh] animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-4 bg-slate-950 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ListFilter className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-md">
                  Chủng loại của: <span className="text-emerald-400">{attributes[activeTermsConfig].name}</span>
                </h3>
              </div>
              <button 
                onClick={() => setActiveTermsConfig(null)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Form to Add Term */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 shrink-0">
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Thêm giá trị chủng loại mới</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newValueTerm}
                  onChange={e => setNewValueTerm(e.target.value)}
                  placeholder="Nhập giá trị (VD: Phủ Veneer)"
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTerm();
                    }
                  }}
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white"
                />
                <button 
                  type="button"
                  onClick={addTerm}
                  className="px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" /> Thêm
                </button>
              </div>
            </div>

            {/* Scrollable Terms List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              <p className="text-xs text-slate-400 italic mb-2">Bạn có thể thay đổi thứ tự sắp xếp bằng các mũi tên lên/xuống</p>
              
              {attributes[activeTermsConfig].values.map((val, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded p-2 text-sm hover:bg-slate-100 transition-colors"
                >
                  <span className="font-semibold text-slate-800">{val}</span>
                  <div className="flex items-center gap-1.5">
                    {/* Move Up */}
                    <button 
                      type="button"
                      disabled={i === 0}
                      onClick={() => moveTerm(i, 'up')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                      title="Di chuyển lên"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    {/* Move Down */}
                    <button 
                      type="button"
                      disabled={i === attributes[activeTermsConfig].values.length - 1}
                      onClick={() => moveTerm(i, 'down')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                      title="Di chuyển xuống"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    {/* Delete */}
                    <button 
                      type="button"
                      onClick={() => removeTerm(i)}
                      className="p-1 text-red-400 hover:text-red-600 ml-1 cursor-pointer"
                      title="Xoá"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {attributes[activeTermsConfig].values.length === 0 && (
                <div className="text-center py-8 text-slate-400 italic">
                  Chưa có chủng loại nào được định nghĩa
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2 shrink-0">
              <button 
                type="button"
                onClick={() => setActiveTermsConfig(null)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded cursor-pointer"
              >
                Đóng
              </button>
              <button 
                type="button"
                onClick={saveTermsConfig}
                disabled={saving}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Lưu cấu hình
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
