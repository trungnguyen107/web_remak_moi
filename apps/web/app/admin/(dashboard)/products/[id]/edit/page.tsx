"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, X, Image as ImageIcon, AlertCircle, CheckCircle2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import Select from 'react-select';
import { PREDEFINED_ATTRIBUTES } from '../../attributes';

const RichTextEditor = dynamic(() => import('../../../../../components/admin/RichTextEditor'), {
  ssr: false,
  loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-lg border border-slate-200"></div>
});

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

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [formData, setFormData] = useState({
    sku: '', name: '', slug: '', categoryId: '',
    price: '', originalPrice: '', stockQuantity: '', description: '',
    shortDescription: '', metaTitle: '', metaDescription: '', metaKeywords: '',
  });
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<{
    sku: string;
    name: string;
    price: string;
    stock_quantity: string;
    attributes?: Record<string, string>;
    is_active?: boolean;
    image_url?: string;
  }[]>([]);
  const [attributes, setAttributes] = useState<{ name: string, values: string[], usedForVariations: boolean }[]>([]);
  const [definedAttributes, setDefinedAttributes] = useState<{ name: string; slug: string; values: string[] }[]>(PREDEFINED_ATTRIBUTES);
  const [activeTab, setActiveTab] = useState<'general' | 'inventory' | 'attributes' | 'variants' | 'seo'>('general');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [erpLoading, setErpLoading] = useState(false);
  const [erpMsg, setErpMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [newAttrName, setNewAttrName] = useState('');
  const [newAttrValues, setNewAttrValues] = useState('');

  useEffect(() => {
    const load = async () => {
      const token = await getToken();
      const headers = { Authorization: `Bearer ${token}` };

      const [catRes, productRes, settingsRes] = await Promise.all([
        fetch(`${API_BASE}/categories`, { headers }),
        fetch(`${API_BASE}/products/admin/detail/${id}`, { headers }),
        fetch(`${API_BASE}/settings`, { headers }),
      ]);

      if (catRes.ok) {
        const cats = await catRes.json();
        if (Array.isArray(cats)) setCategories(cats);
      }

      if (settingsRes && settingsRes.ok) {
        try {
          const settings = await settingsRes.json();
          if (settings.product_attributes) {
            const parsed = JSON.parse(settings.product_attributes);
            if (Array.isArray(parsed)) setDefinedAttributes(parsed);
          }
        } catch {}
      }

      if (productRes.ok) {
        const p = await productRes.json();
        const imgs = Array.isArray(p.images)
          ? p.images
          : typeof p.images === 'string'
          ? JSON.parse(p.images || '[]')
          : [];
        setImages(imgs);
        setFormData({
          sku: p.sku || '',
          name: p.name || '',
          slug: p.slug || '',
          categoryId: String(p.categoryId || p.category_id || ''),
          price: String(p.price || ''),
          originalPrice: String(p.originalPrice || p.original_price || ''),
          stockQuantity: String(p.stockQuantity || p.stock_quantity || ''),
          description: p.description || '',
          shortDescription: p.shortDescription || p.short_description || '',
          metaTitle: p.metaTitle || p.meta_title || '',
          metaDescription: p.metaDescription || p.meta_description || '',
          metaKeywords: p.metaKeywords || p.meta_keywords || '',
        });
        const loadedTags = (p.metaKeywords || p.meta_keywords || '')
          .split(',')
          .map((t: string) => t.trim())
          .filter(Boolean);
        setTags(loadedTags);
        if (Array.isArray(p.product_variants)) {
          setVariants(p.product_variants.map((v: any) => ({
            sku: v.sku || '',
            name: v.variant_name || '',
            price: v.price ? String(v.price) : '',
            stock_quantity: String(v.stock_quantity || '0'),
            attributes: typeof v.variant_attributes === 'string' ? JSON.parse(v.variant_attributes) : v.variant_attributes
          })));
        }
        if (p.attributes) {
          setAttributes(Array.isArray(p.attributes) ? p.attributes : []);
        }
      } else {
        setError('Không tìm thấy sản phẩm');
      }
      setLoading(false);
    };
    load();
  }, [id]);

  const handleErpSync = async () => {
    if (!formData.sku.trim()) return;
    setErpLoading(true);
    setErpMsg(null);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/products/admin/erp-sync/${formData.sku}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.found) {
        setFormData(prev => ({
          ...prev,
          name: data.data.name || prev.name,
          slug: slugify(data.data.name || prev.name),
          categoryId: data.data.category || prev.categoryId,
          price: String(data.data.price || prev.price),
          description: data.data.description || prev.description,
        }));
        setErpMsg({ type: 'success', text: '✓ Đã điền thông tin từ ERP thành công!' });
      } else {
        setErpMsg({ type: 'error', text: data.message });
      }
    } catch {
      setErpMsg({ type: 'error', text: 'Không thể kết nối ERP' });
    } finally {
      setErpLoading(false);
    }
  };

  const addAttribute = () => {
    if (!newAttrName.trim()) return;
    const values = newAttrValues.split('|').map(v => v.trim()).filter(v => v);
    if (values.length === 0) return;
    
    const existingIndex = attributes.findIndex(a => a.name === newAttrName);
    if (existingIndex >= 0) {
      const updated = [...attributes];
      updated[existingIndex].values = Array.from(new Set([...updated[existingIndex].values, ...values]));
      setAttributes(updated);
    } else {
      setAttributes([...attributes, { name: newAttrName, values, usedForVariations: true }]);
    }
    setNewAttrName('');
    setNewAttrValues('');
  };

  const removeAttribute = (index: number) => {
    setAttributes(attributes.filter((_, i) => i !== index));
  };

  const generateVariations = () => {
    const variationAttributes = attributes.filter(a => a.usedForVariations && a.values.length > 0);
    if (variationAttributes.length === 0) {
      alert("Vui lòng thêm ít nhất 1 thuộc tính được dùng cho biến thể!");
      return;
    }

    const cartesian = (arrays: any[][]) => arrays.reduce((a, b) => a.flatMap(d => b.map(e => [d, e].flat())));
    
    const attrValues = variationAttributes.map(a => a.values.map(v => ({ name: a.name, value: v })));
    const combinations = attrValues.length > 1 ? cartesian(attrValues) : attrValues[0].map(x => [x]);

    const newVariants = combinations.map(combo => {
      const comboArr = Array.isArray(combo) ? combo : [combo];
      const nameSuffix = comboArr.map((c: any) => c.value).join(' - ');
      const skuSuffix = comboArr.map((c: any) => slugify(c.value).replace(/-/g, '').toUpperCase().substring(0,3)).join('');
      
      const attrRecord: Record<string, string> = {};
      comboArr.forEach((c: any) => { attrRecord[c.name] = c.value; });

      return {
        name: `${formData.name} - ${nameSuffix}`,
        sku: formData.sku ? `${formData.sku}-${skuSuffix}` : `VAR-${skuSuffix}-${Math.floor(Math.random()*1000)}`,
        price: formData.price || '',
        stock_quantity: '0',
        attributes: attrRecord
      };
    });

    if (variants.length > 0) {
      if (!confirm("Hành động này sẽ xóa các biến thể cũ và tạo lại. Bạn có chắc không?")) return;
    }
    setVariants(newVariants);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const token = await getToken();
      const uploaded: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch(`${API_BASE}/upload/image`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        if (!res.ok) throw new Error('Upload thất bại');
        const { url } = await res.json();
        uploaded.push(url);
      }
      setImages(prev => [...prev, ...uploaded]);
    } catch (e: any) {
      setError('Lỗi upload ảnh: ' + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/products/admin/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          sku: formData.sku,
          name: formData.name,
          slug: formData.slug || slugify(formData.name),
          description: formData.description || '',
          shortDescription: formData.shortDescription || undefined,
          categoryId: formData.categoryId ? Number(formData.categoryId) : undefined,
          price: formData.price ? Number(formData.price) : undefined,
          originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
          stockQuantity: formData.stockQuantity ? Number(formData.stockQuantity) : 0,
          images: images.length ? images : undefined,
          metaTitle: formData.metaTitle || undefined,
          metaDescription: formData.metaDescription || undefined,
          metaKeywords: tags.length > 0 ? tags.join(', ') : formData.metaKeywords || undefined,
          variants: variants.length > 0 ? variants : undefined,
          attributes: attributes.length > 0 ? JSON.stringify(attributes) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || 'Lỗi lưu sản phẩm');
      setSuccess('Đã lưu thành công!');
      setTimeout(() => router.push('/admin/products'), 1000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"/>
      </div>
    );
  }

  const seoTitleLength = formData.metaTitle.length;
  const seoDescLength = formData.metaDescription.length;

  return (
    <form onSubmit={handleSubmit} className={`${previewMode ? 'max-w-[1700px]' : 'max-w-4xl'} mx-auto pb-10 transition-all duration-300`}>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/products" className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Chỉnh sửa sản phẩm</h1>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">{formData.sku}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setPreviewMode(!previewMode)}
            className="border border-slate-200 hover:border-slate-300 text-slate-700 px-4 py-2.5 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors bg-white shadow-sm">
            <ImageIcon className="w-4 h-4 text-green-600"/>
            {previewMode ? 'Đóng xem trước' : 'Xem trước trực tiếp'}
          </button>
          <button type="submit" disabled={saving}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors disabled:opacity-70 shadow-sm">
            <Save className="w-4 h-4"/>
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 text-red-600 text-sm p-4 rounded-lg border border-red-100">
          <AlertCircle className="w-4 h-4 flex-shrink-0"/>{error}
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center gap-2 bg-green-50 text-green-600 text-sm p-4 rounded-lg border border-green-100">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0"/>{success}
        </div>
      )}

      <div className={previewMode ? "grid grid-cols-1 lg:grid-cols-2 gap-8 items-start" : ""}>
        {/* Cột trái chứa biểu mẫu */}
        <div className="space-y-6">
          <div className={`grid grid-cols-1 ${previewMode ? 'xl:grid-cols-4' : 'lg:grid-cols-4'} gap-6`}>
            <div className={`${previewMode ? 'xl:col-span-3' : 'lg:col-span-3'} col-span-1 space-y-6`}>
          {/* Thông tin cơ bản (Always visible) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tên sản phẩm *</label>
                <input type="text" required value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Mô tả chi tiết</label>
                <RichTextEditor
                  value={formData.description}
                  onChange={content => setFormData({...formData, description: content})}
                  placeholder="Nhập mô tả chi tiết sản phẩm..."
                />
              </div>
            </div>
          </div>

          {/* Dữ liệu sản phẩm (Tabbed Interface) */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 font-semibold text-slate-700">
              Dữ liệu sản phẩm
            </div>
            <div className="flex flex-col md:flex-row min-h-[400px]">
              {/* Sidebar Tabs */}
              <div className="w-full md:w-48 bg-slate-50 border-r border-slate-200 flex flex-col">
                <button type="button" onClick={() => setActiveTab('general')} className={`text-left px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'general' ? 'bg-white border-l-2 border-green-600 text-green-700' : 'text-slate-600 hover:bg-slate-100'}`}>Chung</button>
                <button type="button" onClick={() => setActiveTab('attributes')} className={`text-left px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'attributes' ? 'bg-white border-l-2 border-green-600 text-green-700' : 'text-slate-600 hover:bg-slate-100'}`}>Thuộc tính & Biến thể</button>
                <button type="button" onClick={() => setActiveTab('seo')} className={`text-left px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'seo' ? 'bg-white border-l-2 border-green-600 text-green-700' : 'text-slate-600 hover:bg-slate-100'}`}>Tối ưu SEO</button>
              </div>
              
              {/* Tab Content */}
              <div className="p-6 flex-1 bg-white">
                {activeTab === 'general' && (
                  <div className="space-y-4 max-w-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Mã SKU</label>
                        <input type="text" value={formData.sku} placeholder="Vd: RMKCA-001"
                          onChange={e => setFormData({...formData, sku: e.target.value.toUpperCase()})}
                          className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm"/>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Tồn kho</label>
                        <input type="number" min="0" value={formData.stockQuantity}
                          onChange={e => setFormData({...formData, stockQuantity: e.target.value})}
                          className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Giá bán (VNĐ) *</label>
                        <input type="number" min="0" value={formData.price}
                          onChange={e => setFormData({...formData, price: e.target.value})}
                          className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Giá gốc (VNĐ)</label>
                        <input type="number" min="0" value={formData.originalPrice}
                          onChange={e => setFormData({...formData, originalPrice: e.target.value})}
                          className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'attributes' && (
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-3 overflow-visible">
                      <h3 className="text-sm font-bold text-slate-800">Thêm thuộc tính mới</h3>
                      <div className="flex flex-col md:flex-row gap-3 items-end">
                        <div className="w-full md:w-1/3">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Tên (VD: Màu sắc)</label>
                          <Select
                            options={definedAttributes.map(a => ({ value: a.name, label: a.name }))}
                            value={newAttrName ? { value: newAttrName, label: newAttrName } : null}
                            onChange={(selected: any) => {
                              setNewAttrName(selected?.value || '');
                              setNewAttrValues('');
                            }}
                            placeholder="Chọn hoặc gõ tên..."
                            isClearable
                            isSearchable
                            styles={{ control: (base: any) => ({ ...base, minHeight: '38px', borderRadius: '0.375rem', borderColor: '#cbd5e1' }) }}
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Giá trị (Tags)</label>
                          <div className="flex gap-2">
                            <div className="flex-1">
                              <Select
                                isMulti
                                options={(definedAttributes.find(a => a.name === newAttrName)?.values || []).map(v => ({ value: v, label: v }))}
                                value={newAttrValues ? newAttrValues.split('|').filter(Boolean).map(v => ({ value: v, label: v })) : []}
                                onChange={(selected: any) => setNewAttrValues(selected ? selected.map((s: any) => s.value).join('|') : '')}
                                placeholder="Chọn các giá trị..."
                                noOptionsMessage={() => "Vui lòng chọn Tên thuộc tính trước"}
                                styles={{ control: (base: any) => ({ ...base, minHeight: '38px', borderRadius: '0.375rem', borderColor: '#cbd5e1' }) }}
                              />
                            </div>
                            <button type="button" onClick={addAttribute} className="px-4 py-2 bg-slate-800 text-white text-sm font-semibold rounded hover:bg-slate-700 whitespace-nowrap">Thêm</button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {attributes.length > 0 && (
                      <div className="space-y-3">
                        {attributes.map((attr, idx) => (
                          <div key={idx} className="border border-slate-200 rounded p-4 relative group">
                            <button type="button" onClick={() => removeAttribute(idx)} className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100"><X className="w-4 h-4"/></button>
                            <div className="flex gap-4 items-start">
                              <div className="w-1/4 font-bold text-sm text-slate-800">{attr.name}</div>
                              <div className="flex-1 space-y-2">
                                <div className="flex flex-wrap gap-1">
                                  {attr.values.map((v, i) => (
                                    <span key={i} className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-mono">{v}</span>
                                  ))}
                                </div>
                                <label className="flex items-center gap-2 text-sm cursor-pointer mt-2">
                                  <input type="checkbox" checked={attr.usedForVariations} 
                                    onChange={e => {
                                      const newAttrs = [...attributes];
                                      newAttrs[idx].usedForVariations = e.target.checked;
                                      setAttributes(newAttrs);
                                    }}
                                  />
                                  Dùng cho biến thể
                                </label>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Các biến thể */}
                    <div className="pt-6 border-t border-slate-200 mt-6">
                      <h3 className="text-sm font-bold text-slate-800 mb-4">Các biến thể sản phẩm</h3>
                      <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded border border-slate-200">
                      <p className="text-sm text-slate-600">Thêm các thuộc tính trước khi tạo biến thể.</p>
                      <button type="button" onClick={generateVariations} className="px-4 py-2 bg-slate-800 text-white text-sm font-semibold rounded hover:bg-slate-700 whitespace-nowrap">
                        Sinh biến thể từ Thuộc tính
                      </button>
                    </div>

                    {variants.length > 0 && (
                      <div className="space-y-4 mt-4">
                        {variants.map((v: any, i) => (
                          <div key={i} className="p-4 border border-slate-200 rounded-xl bg-slate-50 relative group overflow-visible shadow-sm">
                            <button type="button" onClick={() => setVariants(variants.filter((_, idx) => idx !== i))}
                              className="absolute top-3 right-3 text-slate-400 hover:text-red-500 transition-colors">
                              <X className="w-4 h-4"/>
                            </button>

                            {/* Variant Title & Active Status */}
                            <div className="flex justify-between items-center mb-3 pr-6 border-b border-slate-200 pb-2">
                              <span className="text-xs font-bold text-slate-700">{v.name || `Biến thể #${i + 1}`}</span>
                              <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                                <input type="checkbox" checked={v.is_active !== false}
                                  onChange={e => {
                                    const newV = [...variants];
                                    newV[i].is_active = e.target.checked;
                                    setVariants(newV);
                                  }}
                                  className="rounded text-green-600 focus:ring-green-500 w-3.5 h-3.5"
                                />
                                Kích hoạt
                              </label>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4">
                              {/* Left: image preview box for the variant */}
                              <div className="flex-shrink-0 flex flex-col items-center gap-1.5">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Ảnh biến thể</span>
                                <div className="w-16 h-16 bg-white border border-slate-200 rounded-lg relative overflow-hidden flex items-center justify-center">
                                  {v.image_url ? (
                                    <img src={v.image_url} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <ImageIcon className="w-5 h-5 text-slate-300" />
                                  )}
                                </div>
                                {images.length > 0 && (
                                  <select
                                    value={v.image_url || ''}
                                    onChange={e => {
                                      const newV = [...variants];
                                      newV[i].image_url = e.target.value;
                                      setVariants(newV);
                                    }}
                                    className="text-[10px] w-20 px-1 py-0.5 border border-slate-200 rounded bg-white text-slate-600 outline-none"
                                  >
                                    <option value="">(Chung)</option>
                                    {images.map((img, idx) => (
                                      <option key={idx} value={img}>Ảnh #{idx + 1}</option>
                                    ))}
                                  </select>
                                )}
                              </div>

                              {/* Right: attributes and details */}
                              <div className="flex-1 space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                  {attributes.filter(a => a.usedForVariations).map(attr => (
                                    <div key={attr.name}>
                                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">{attr.name}</label>
                                      <Select
                                        options={attr.values.map(val => ({ value: val, label: val }))}
                                        value={v.attributes && v.attributes[attr.name] ? { value: v.attributes[attr.name], label: v.attributes[attr.name] } : null}
                                        onChange={(selected: any) => {
                                          const newV = [...variants];
                                          if (!newV[i].attributes) newV[i].attributes = {};
                                          newV[i].attributes![attr.name] = selected?.value || '';
                                          const newAttrVals = Object.values(newV[i].attributes || {}).filter(Boolean);
                                          newV[i].name = `${formData.name} - ${newAttrVals.join(' - ')}`;
                                          setVariants(newV);
                                        }}
                                        placeholder={`Chọn...`}
                                        isClearable
                                        styles={{ control: (base: any) => ({ ...base, minHeight: '34px', fontSize: '13px' }) }}
                                        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                                      />
                                    </div>
                                  ))}
                                </div>

                                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200/50">
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mã SKU *</label>
                                    <input type="text" value={v.sku}
                                      onChange={e => {
                                        const newV = [...variants]; newV[i].sku = e.target.value.toUpperCase(); setVariants(newV);
                                      }}
                                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-green-500 outline-none font-mono"/>
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Giá bán</label>
                                    <input type="number" value={v.price} placeholder={formData.price || "Giá gốc"}
                                      onChange={e => {
                                        const newV = [...variants]; newV[i].price = e.target.value; setVariants(newV);
                                      }}
                                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-green-500 outline-none"/>
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tồn kho</label>
                                    <input type="number" value={v.stock_quantity}
                                      onChange={e => {
                                        const newV = [...variants]; newV[i].stock_quantity = e.target.value; setVariants(newV);
                                      }}
                                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-green-500 outline-none"/>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
                  <div className="space-y-4 max-w-2xl">
                    <div>
                      <div className="flex justify-between items-end mb-1">
                        <label className="block text-sm font-semibold text-slate-700">Thẻ Meta Title</label>
                        <span className={`text-xs ${seoTitleLength > 60 ? 'text-red-500 font-bold' : 'text-slate-500'}`}>{seoTitleLength} / 60</span>
                      </div>
                      <input type="text" value={formData.metaTitle}
                        onChange={e => setFormData({...formData, metaTitle: e.target.value})}
                        className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                    </div>
                    <div>
                      <div className="flex justify-between items-end mb-1">
                        <label className="block text-sm font-semibold text-slate-700">Meta Description</label>
                        <span className={`text-xs ${seoDescLength > 160 ? 'text-red-500 font-bold' : 'text-slate-500'}`}>{seoDescLength} / 160</span>
                      </div>
                      <textarea rows={3} value={formData.metaDescription}
                        onChange={e => setFormData({...formData, metaDescription: e.target.value})}
                        className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Đường dẫn (Slug)</label>
                      <input type="text" value={formData.slug}
                        onChange={e => setFormData({...formData, slug: e.target.value})}
                        className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm text-slate-600"/>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Từ khóa SEO (Meta Keywords)</label>
                      <div className="flex flex-wrap gap-1.5 mb-2 min-h-[32px] p-2 border border-slate-200 rounded bg-slate-50">
                        {tags.map((tag, idx) => (
                          <span key={idx} className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs font-semibold">
                            {tag}
                            <button type="button" onClick={() => setTags(tags.filter((_, i) => i !== idx))} className="text-blue-400 hover:text-red-500">
                              <X className="w-3 h-3"/>
                            </button>
                          </span>
                        ))}
                        {tags.length === 0 && <span className="text-xs text-slate-400 italic">Chưa có từ khóa nào</span>}
                      </div>
                      <div className="flex gap-2">
                        <input type="text" value={tagInput} placeholder="Nhập từ khóa rồi bấm Thêm..."
                          onChange={e => setTagInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ',') {
                              e.preventDefault();
                              const val = tagInput.trim().replace(/,$/, '');
                              if (val && !tags.includes(val)) setTags([...tags, val]);
                              setTagInput('');
                            }
                          }}
                          className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded outline-none focus:border-green-500"/>
                        <button type="button" onClick={() => {
                          const val = tagInput.trim();
                          if (val && !tags.includes(val)) setTags([...tags, val]);
                          setTagInput('');
                        }} className="px-3 py-1.5 bg-slate-700 text-white text-xs font-bold rounded hover:bg-slate-600">Thêm</button>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">Gõ từ khóa rồi bấm Enter hoặc dấu phẩy để thêm. VD: bông khoáng, cách âm, rockwool</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Cột phải (col-span-1) */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-sm font-bold text-slate-800 mb-4">Danh mục *</h2>
            <select value={formData.categoryId}
              onChange={e => setFormData({...formData, categoryId: e.target.value})}
              className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm">
              <option value="">-- Chọn danh mục --</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-sm font-bold text-slate-800 mb-4">Mô tả ngắn</h2>
            <textarea rows={4} value={formData.shortDescription}
              onChange={e => setFormData({...formData, shortDescription: e.target.value})}
              placeholder="Hiển thị ở trang danh sách..."
              className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-sm"/>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-sm font-bold text-slate-800 mb-3">Từ khóa sản phẩm</h2>
            <div className="flex flex-wrap gap-1.5 min-h-[28px]">
              {tags.map((tag, idx) => (
                <span key={idx} className="inline-flex items-center gap-0.5 bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                  #{tag}
                  <button type="button" onClick={() => setTags(tags.filter((_, i) => i !== idx))} className="text-green-400 hover:text-red-500 ml-0.5">
                    <X className="w-2.5 h-2.5"/>
                  </button>
                </span>
              ))}
              {tags.length === 0 && <p className="text-xs text-slate-400 italic">Thêm từ khóa ở tab SEO</p>}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-sm font-bold text-slate-800 mb-1">Hình ảnh sản phẩm</h2>
            <p className="text-xs text-slate-500 mb-4">JPG, PNG tối đa 10MB/ảnh</p>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-3">
                {images.map((url, idx) => (
                  <div key={idx} className="relative group aspect-square">
                    <img src={url} alt="" className="w-full h-full object-cover rounded-lg border border-slate-200"/>
                    <button type="button" onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-3 h-3"/>
                    </button>
                    {idx === 0 && <span className="absolute bottom-1 left-1 bg-green-500 text-white text-[10px] px-1.5 py-0.5 rounded">Ảnh bìa</span>}
                  </div>
                ))}
              </div>
            )}

            <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept="image/*" className="hidden" />
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading}
              className="w-full flex items-center justify-center gap-2 py-8 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 hover:border-green-500 hover:text-green-600 transition-colors bg-slate-50">
              {uploading ? <div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin"/> : <ImageIcon className="w-6 h-6"/>}
              <span className="text-sm font-medium">{uploading ? 'Đang tải...' : 'Upload ảnh'}</span>
            </button>
          </div>
          </div>
        </div>
        </div>

        {/* Cột phải chứa Live Preview */}
        {previewMode && (
          <div className="lg:sticky lg:top-6">
            <ProductPreview
              formData={formData}
              images={images}
              tags={tags}
              attributes={attributes}
              variants={variants}
            />
          </div>
        )}
      </div>
    </form>
  );
}

function ProductPreview({ formData, images, tags, attributes, variants }: {
  formData: any;
  images: string[];
  tags: string[];
  attributes: any[];
  variants: any[];
}) {
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({});

  const activeVariant = variants.find(v => {
    if (!v.attributes || Object.keys(v.attributes).length === 0) return false;
    return Object.entries(v.attributes).every(([key, val]) => selectedAttrs[key] === val);
  });

  const displayPrice = activeVariant?.price
    ? Number(activeVariant.price)
    : (formData.price ? Number(formData.price) : 0);

  const displayOriginalPrice = formData.originalPrice ? Number(formData.originalPrice) : null;
  const discount = displayOriginalPrice && displayOriginalPrice > displayPrice
    ? Math.round((1 - displayPrice / displayOriginalPrice) * 100)
    : null;

  const previewImage = activeVariant?.image_url || images[0] || 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=600&auto=format&fit=crop';

  return (
    <div className="bg-slate-50 border border-slate-200 shadow-inner rounded-2xl p-6 h-[85vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-3">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"/>
          XEM TRƯỚC TRỰC TIẾP
        </h3>
        <span className="text-[10px] text-slate-400 bg-slate-200 px-2 py-0.5 rounded font-bold">LIVE MOCKUP</span>
      </div>

      {/* Breadcrumb mock */}
      <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-4 font-medium">
        <span>Trang chủ</span>
        <span>/</span>
        <span>Sản phẩm</span>
        <span>/</span>
        <span className="text-slate-600 truncate max-w-[150px]">{formData.name || 'Tên sản phẩm'}</span>
      </div>

      {/* Main product card */}
      <div className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Image preview box */}
          <div className="relative aspect-square border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50/50 flex items-center justify-center p-4">
            {discount && (
              <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-black px-2 py-1 rounded shadow transform -rotate-3">
                GIẢM {discount}%
              </div>
            )}
            <img src={previewImage} alt="Preview" className="max-h-full max-w-full object-contain hover:scale-102 transition-transform duration-300"/>
          </div>

          {/* Info preview box */}
          <div className="p-5 bg-slate-50/30 flex flex-col justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight mb-2">
                {formData.name || 'Tên sản phẩm'}
              </h1>

              {/* Price section */}
              <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm mb-4">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Giá tốt nhất</div>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-2xl font-black text-red-500">
                    {displayPrice ? `${new Intl.NumberFormat('vi-VN').format(displayPrice)} ₫` : 'Liên hệ'}
                  </span>
                  {displayOriginalPrice && displayOriginalPrice > displayPrice && (
                    <span className="text-sm font-medium text-slate-400 line-through">
                      {new Intl.NumberFormat('vi-VN').format(displayOriginalPrice)} ₫
                    </span>
                  )}
                </div>
              </div>

              {/* Attributes selectors for variations */}
              {attributes.filter(a => a.usedForVariations).length > 0 && (
                <div className="space-y-3 mb-4">
                  {attributes.filter(a => a.usedForVariations).map(attr => (
                    <div key={attr.name} className="text-xs">
                      <span className="block font-bold text-slate-600 mb-1">{attr.name}:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {attr.values.map((val: string) => {
                          const isSelected = selectedAttrs[attr.name] === val;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setSelectedAttrs({ ...selectedAttrs, [attr.name]: val })}
                              className={`px-2.5 py-1 rounded border text-xs font-medium transition-all ${
                                isSelected
                                  ? 'bg-green-600 text-white border-green-600'
                                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Special info checks */}
            <div className="space-y-1 bg-green-50/50 p-3 rounded-xl border border-green-100/70 text-[11px] text-slate-700">
              <div className="font-bold text-slate-900 mb-1">Đặc tính nổi bật:</div>
              <p className="italic text-slate-500 mb-2 line-clamp-2">{formData.shortDescription || 'Mô tả ngắn hiển thị ở đây...'}</p>
              <div className="flex items-center gap-1.5">
                <span className="text-green-600 font-bold">✓</span>
                <span>Sản phẩm chính hãng 100% Remak</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Solutions mock */}
      <div className="bg-white rounded-xl border border-slate-200/60 p-4 mb-6 shadow-sm">
        <h4 className="text-xs font-bold text-slate-800 mb-2">Giải pháp phù hợp</h4>
        <div className="flex flex-wrap gap-1.5">
          {['Cách âm công trình', 'Cách nhiệt & Chống nóng'].map(sol => (
            <span key={sol} className="px-2.5 py-1 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 border border-slate-200">
              → {sol}
            </span>
          ))}
        </div>
      </div>

      {/* HTML description preview */}
      <div className="bg-white rounded-xl border border-slate-200/60 p-5 shadow-sm">
        <h4 className="font-bold text-slate-800 text-sm mb-4 border-b border-slate-100 pb-2">Chi tiết sản phẩm</h4>
        <div
          className="prose prose-sm max-w-none text-slate-600 text-xs leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formData.description || '<p class="italic text-slate-400">Đang cập nhật nội dung chi tiết...</p>' }}
        />
      </div>

      {/* Tags preview */}
      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5 items-center">
          <span className="text-xs text-slate-400 font-bold">Tags:</span>
          {tags.map(tag => (
            <span key={tag} className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded border border-slate-200">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
