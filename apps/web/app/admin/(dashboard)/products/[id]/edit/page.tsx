"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, X, Image as ImageIcon, ImagePlus, AlertCircle, CheckCircle2, Plus, RefreshCw, ChevronDown } from 'lucide-react';
import dynamic from 'next/dynamic';
import { PREDEFINED_ATTRIBUTES } from '../../attributes';

const RichTextEditor = dynamic(() => import('../../../../../components/admin/RichTextEditor'), {
  ssr: false,
  loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-lg border border-slate-200"></div>
});

const API_BASE = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? '/api' : 'http://localhost:4000/api');

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim().replace(/\s+/g, '-');
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const mainImageInputRef = useRef<HTMLInputElement>(null);
  const albumImagesInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [formData, setFormData] = useState({
    sku: '', name: '', slug: '', categoryId: '',
    price: '', originalPrice: '', stockQuantity: '', description: '',
    shortDescription: '', metaTitle: '', metaDescription: '', metaKeywords: '',
    isFeatured: false, isActive: true, erpItemCode: '',
  });
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<{
    id?: number;
    sku: string;
    name: string;
    price: string;
    stock_quantity: string;
    attributes?: Record<string, string>;
    is_active?: boolean;
    image_url?: string;
    erp_item_code?: string;
  }[]>([]);
  const [definedAttributes, setDefinedAttributes] = useState<{ name: string; slug: string; values: string[] }[]>(PREDEFINED_ATTRIBUTES);
  const [uploading, setUploading] = useState(false);
  const [uploadingAlbum, setUploadingAlbum] = useState(false);
  const [saving, setSaving] = useState(false);
  const [erpLoading, setErpLoading] = useState(false);
  const [erpMsg, setErpMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [expandedVariants, setExpandedVariants] = useState<number[]>([]);
  const [quickGenRows, setQuickGenRows] = useState<{ attrName: string; values: string }[]>([
    { attrName: '', values: '' },
  ]);
  const [showQuickGen, setShowQuickGen] = useState(false);

  const toggleVariantExpand = (idx: number) => {
    setExpandedVariants(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
  };

  const getAttributesFromVariants = (variantsList: typeof variants) => {
    const attrs: { name: string, values: string[], usedForVariations: boolean }[] = [];
    variantsList.forEach(v => {
      if (v.attributes) {
        Object.entries(v.attributes).forEach(([key, val]) => {
          const trimmedKey = key.trim();
          const trimmedVal = val.trim();
          if (!trimmedKey || !trimmedVal) return;
          const existing = attrs.find(a => a.name.toLowerCase() === trimmedKey.toLowerCase());
          if (existing) {
            if (!existing.values.includes(trimmedVal)) {
              existing.values.push(trimmedVal);
            }
          } else {
            attrs.push({ name: trimmedKey, values: [trimmedVal], usedForVariations: true });
          }
        });
      }
    });
    return attrs;
  };

  useEffect(() => {
    const load = async () => {
      const token = await getToken();
      const headers = { Authorization: `Bearer ${token}` };

      let catRes, productRes, settingsRes;
      try {
        [catRes, productRes, settingsRes] = await Promise.all([
          fetch(`${API_BASE}/categories`, { headers }),
          fetch(`${API_BASE}/products/admin/detail/${id}`, { headers }),
          fetch(`${API_BASE}/settings`, { headers }),
        ]);
      } catch (err) {
        setError('Không thể kết nối đến máy chủ. Vui lòng thử lại sau.');
        setLoading(false);
        return;
      }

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
          isFeatured: p.isFeatured ?? p.is_featured ?? false,
          isActive: p.isActive ?? p.is_active ?? true,
          erpItemCode: p.erp_item_code || '',
        });
        const loadedTags = (p.metaKeywords || p.meta_keywords || '')
          .split(',')
          .map((t: string) => t.trim())
          .filter(Boolean);
        setTags(loadedTags);
        if (Array.isArray(p.variants)) {
          setVariants(p.variants.map((v: any) => ({
            id: v.id,
            sku: v.sku || '',
            name: v.name || v.variant_name || '',
            price: v.price !== null && v.price !== undefined ? String(Number(v.price)) : '',
            stock_quantity: String(v.stock_quantity || '0'),
            attributes: typeof v.variant_attributes === 'string'
              ? (() => { try { return JSON.parse(v.variant_attributes); } catch { return {}; } })()
              : v.variant_attributes || {},
            is_active: v.is_active !== false,
            image_url: v.image_url || '',
            erp_item_code: v.erp_item_code || '',
          })));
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
      const res = await fetch(`${API_BASE}/sync/admin/item-price/${encodeURIComponent(formData.sku)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.found) {
        const priceStr = data.data.price ? String(Math.round(data.data.price)) : '';
        setFormData(prev => ({
          ...prev,
          price: priceStr || prev.price,
          erpItemCode: data.data.item_code || prev.erpItemCode,
        }));
        const priceDisplay = data.data.price
          ? `${new Intl.NumberFormat('vi-VN').format(data.data.price)} ₫`
          : 'không có giá';
        setErpMsg({ type: 'success', text: `✓ ${data.data.name} — Giá: ${priceDisplay}` });
      } else {
        setErpMsg({ type: 'error', text: data.message });
      }
    } catch {
      setErpMsg({ type: 'error', text: 'Không thể kết nối ERP' });
    } finally {
      setErpLoading(false);
    }
  };

  const handleQuickGenerate = () => {
    const attrArrays = quickGenRows
      .map(r => ({
        name: r.attrName.trim(),
        vals: r.values.split(',').map(v => v.trim()).filter(Boolean),
      }))
      .filter(r => r.name && r.vals.length > 0);

    if (attrArrays.length === 0) return;

    // Cartesian product
    const combos: Record<string, string>[] = attrArrays.reduce<Record<string, string>[]>(
      (acc, { name, vals }) =>
        acc.flatMap(existing => vals.map(v => ({ ...existing, [name]: v }))),
      [{}],
    );

    const baseSku = (formData.sku || 'VAR').toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const existingCount = variants.length;
    const toSkuPart = (s: string) =>
      s.normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/đ/gi, 'D').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6) || 'X';

    const newVariants = combos.map((attrs, idx) => {
      const suffix = Object.values(attrs).map(toSkuPart).join('-');
      return {
        sku: `${baseSku}-${suffix}-${existingCount + idx + 1}`,
        name: buildVariantName(formData.name, attrs),
        price: formData.price || '',
        stock_quantity: '0',
        attributes: attrs,
        is_active: true,
      };
    });

    const newIdxs = newVariants.map((_, i) => existingCount + i);
    setVariants(prev => [...prev, ...newVariants]);
    setExpandedVariants(prev => [...prev, ...newIdxs]);
    setShowQuickGen(false);
    setQuickGenRows([{ attrName: '', values: '' }]);
    setSuccess(`Đã thêm ${newVariants.length} biến thể — nhấn Lưu để lưu thay đổi`);
    setTimeout(() => setSuccess(''), 5000);
  };

  const handleAddVariant = () => {
    const defaultAttrs = definedAttributes.length > 0
      ? Object.fromEntries(definedAttributes.slice(0, 2).map(a => [a.name, '']))
      : { 'Kích thước': '', 'Màu sắc': '' };

    const newIdx = variants.length;
    setVariants(prev => [
      ...prev,
      {
        sku: formData.sku ? `${formData.sku}-${prev.length + 1}` : `VAR-${Math.floor(Math.random()*10000)}`,
        name: formData.name || '',
        price: formData.price || '',
        stock_quantity: formData.stockQuantity || '0',
        attributes: defaultAttrs,
        is_active: true
      }
    ]);
    setExpandedVariants(prev => [...prev, newIdx]);
  };

  const handleUpdateVariantField = (idx: number, field: string, val: any) => {
    setVariants(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  const buildVariantName = (productName: string, attrs: Record<string, string>) => {
    const suffix = Object.entries(attrs)
      .filter(([, v]) => v && v.trim())
      .map(([k, v]) => `${k}: ${v}`)
      .join(' | ');
    return suffix ? `${productName || 'Sản phẩm'} (${suffix})` : productName || 'Sản phẩm';
  };

  const handleUpdateVariantAttribute = (vIdx: number, oldKey: string, newKey: string, newVal: string) => {
    setVariants(prev => {
      const copy = [...prev];
      const attrs = { ...(copy[vIdx].attributes || {}) };
      if (oldKey !== newKey) {
        delete attrs[oldKey];
      }
      attrs[newKey] = newVal;
      copy[vIdx].attributes = attrs;
      
      const suffix = Object.values(attrs).filter(v => v && String(v).trim()).join(' - ');
      if (suffix) {
        copy[vIdx].name = `${formData.name || 'Sản phẩm'} - ${suffix}`;
      }
      return copy;
    });
  };

  const handleDeleteVariantAttribute = (vIdx: number, key: string) => {
    setVariants(prev => {
      const copy = [...prev];
      const attrs = { ...(copy[vIdx].attributes || {}) };
      delete attrs[key];
      copy[vIdx].attributes = attrs;
      
      const suffix = Object.values(attrs).filter(v => v && String(v).trim()).join(' - ');
      if (suffix) {
        copy[vIdx].name = `${formData.name || 'Sản phẩm'} - ${suffix}`;
      }
      return copy;
    });
  };

  const handleAddVariantAttribute = (vIdx: number) => {
    setVariants(prev => {
      const copy = [...prev];
      const attrs = { ...(copy[vIdx].attributes || {}) };
      let newKey = `Thuộc tính ${Object.keys(attrs).length + 1}`;
      let counter = Object.keys(attrs).length + 1;
      while (newKey in attrs) {
        counter++;
        newKey = `Thuộc tính ${counter}`;
      }
      attrs[newKey] = '';
      copy[vIdx].attributes = attrs;
      return copy;
    });
  };

  const handleDeleteVariant = async (idx: number) => {
    const variant = variants[idx];
    if (variant?.id) {
      try {
        const token = await getToken();
        await fetch(`${API_BASE}/products/admin/variants/${variant.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        /* ignore — still remove from UI */
      }
    }
    setVariants(prev => prev.filter((_, i) => i !== idx));
    setExpandedVariants(prev =>
      prev.filter(i => i !== idx).map(i => (i > idx ? i - 1 : i))
    );
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const token = await getToken();
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/upload/image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!res.ok) {
        let msg = 'Upload thất bại';
        try {
          const errData = await res.json();
          msg = errData.message || errData.error || msg;
        } catch {}
        throw new Error(msg);
      }
      const { url } = await res.json();
      setImages(prev => {
        const copy = [...prev];
        copy[0] = url;
        return copy;
      });
    } catch (e: any) {
      setError('Lỗi upload ảnh chính: ' + e.message);
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleAlbumImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingAlbum(true);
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
        if (!res.ok) {
        let msg = 'Upload thất bại';
        try {
          const errData = await res.json();
          msg = errData.message || errData.error || msg;
        } catch {}
        throw new Error(msg);
      }
        const { url } = await res.json();
        uploaded.push(url);
      }
      setImages(prev => [...prev, ...uploaded]);
    } catch (e: any) {
      setError('Lỗi upload ảnh thư viện: ' + e.message);
    } finally {
      setUploadingAlbum(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleDeleteMainImage = () => {
    setImages(prev => {
      const copy = [...prev];
      copy.shift();
      return copy;
    });
  };

  const handleDeleteAlbumImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const token = await getToken();
      const extractedAttrs = getAttributesFromVariants(variants);
      const res = await fetch(`${API_BASE}/products/admin/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          sku: formData.sku || slugify(formData.name).replace(/-/g, '').toUpperCase().slice(0, 20),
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
          variants: variants.length > 0 ? variants.map(v => ({
            ...v,
            attributes: v.attributes
              ? Object.fromEntries(Object.entries(v.attributes).filter(([, val]) => val && String(val).trim()))
              : undefined,
          })) : undefined,
          attributes: extractedAttrs.length > 0 ? JSON.stringify(extractedAttrs) : undefined,
          isFeatured: formData.isFeatured,
          isActive: formData.isActive,
          erp_item_code: formData.erpItemCode || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Lỗi lưu sản phẩm');
      setSuccess('Đã cập nhật sản phẩm thành công!');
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
    <form onSubmit={handleSubmit} className={`${previewMode ? 'max-w-[1700px]' : 'max-w-6xl'} mx-auto pb-10 transition-all duration-300`}>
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
        <div className="space-y-6">

          {/* Top grid: basic info (2/3) + sidebar (1/3) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">

              {/* Basic info */}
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

              {/* Pricing */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
                <h2 className="font-semibold text-slate-700 text-base border-b border-slate-100 pb-3">Giá & Kho hàng</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mã SKU</label>
                    <input type="text" value={formData.sku} placeholder="Vd: RMKCA-001"
                      onChange={e => setFormData({...formData, sku: e.target.value.toUpperCase()})}
                      className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm"/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tồn kho</label>
                    <input type="number" min="0" value={formData.stockQuantity}
                      onChange={e => setFormData({...formData, stockQuantity: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Giá bán (VNĐ) *</label>
                    <input type="number" min="0" value={formData.price}
                      onChange={e => setFormData({...formData, price: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Giá gốc (VNĐ)</label>
                    <input type="number" min="0" value={formData.originalPrice}
                      onChange={e => setFormData({...formData, originalPrice: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"/>
                  </div>
                </div>
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mã hàng ERPNext</label>
                    <input type="text" value={formData.erpItemCode}
                      onChange={e => setFormData({...formData, erpItemCode: e.target.value})}
                      placeholder="Vd: 1001001"
                      className="w-full px-4 py-2 border border-slate-200 rounded focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none font-mono text-sm"/>
                    <p className="text-xs text-slate-400 mt-1">Mã item trong ERPNext để tạo Báo giá tự động khi có đơn hàng</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Đồng bộ giá ERP (theo SKU)</label>
                    <div className="flex gap-2">
                      <input type="text" value={formData.sku} readOnly
                        className="flex-1 px-4 py-2 border border-slate-200 rounded bg-slate-50 outline-none text-sm font-mono text-slate-500"/>
                      <button type="button" onClick={handleErpSync} disabled={erpLoading || !formData.sku}
                        className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-sm font-semibold transition-colors disabled:opacity-50">
                        {erpLoading ? <RefreshCw className="w-4 h-4 animate-spin"/> : <RefreshCw className="w-4 h-4"/>}
                        Đồng bộ giá
                      </button>
                    </div>
                    {erpMsg && (
                      <p className={`text-xs mt-1.5 font-medium ${erpMsg.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>{erpMsg.text}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Publish status */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-3">
                <h2 className="text-sm font-bold text-slate-800">Trạng thái xuất bản</h2>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm text-slate-700">Kích hoạt (hiển thị)</span>
                  <button
                    type="button"
                    onClick={() => setFormData(p => ({ ...p, isActive: !p.isActive }))}
                    className={`relative w-10 h-6 rounded-full transition-colors ${formData.isActive ? 'bg-green-500' : 'bg-slate-200'}`}
                  >
                    <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${formData.isActive ? 'translate-x-4' : ''}`} />
                  </button>
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-sm text-slate-700">Nổi bật (trang chủ)</span>
                    <p className="text-xs text-slate-400 mt-0.5">Hiển thị trong mục sản phẩm nổi bật</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(p => ({ ...p, isFeatured: !p.isFeatured }))}
                    className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${formData.isFeatured ? 'bg-amber-400' : 'bg-slate-200'}`}
                  >
                    <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${formData.isFeatured ? 'translate-x-4' : ''}`} />
                  </button>
                </label>
              </div>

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
                  {tags.length === 0 && <p className="text-xs text-slate-400 italic">Thêm từ khóa ở phần SEO</p>}
                </div>
              </div>

              {/* Box 1: Ảnh sản phẩm (Main Image) */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">Ảnh sản phẩm</h2>
                  <div className="flex gap-1 text-slate-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <div 
                    onClick={() => mainImageInputRef.current?.click()}
                    className="relative w-full max-w-[280px] aspect-square rounded-xl border border-slate-200/80 bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden group shadow-sm hover:border-green-500 transition-all duration-300"
                  >
                    {images[0] ? (
                      <>
                        <img src={images[0]} alt="Ảnh sản phẩm" className="w-full h-full object-contain p-4 group-hover:scale-102 transition-transform" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-white text-xs font-semibold bg-green-600 px-3 py-1.5 rounded-lg shadow-md">Đổi ảnh</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-6 text-slate-400">
                        <ImageIcon className="w-8 h-8 mb-2" />
                        <span className="text-xs font-semibold">Thêm ảnh chính</span>
                      </div>
                    )}
                  </div>
                  <input type="file" ref={mainImageInputRef} onChange={handleMainImageUpload} accept="image/*" className="hidden" />
                  
                  <p className="text-xs text-slate-500 mt-4 text-center">Nhấn vào ảnh để sửa hoặc cập nhật</p>
                  
                  {images[0] && (
                    <button 
                      type="button" 
                      onClick={handleDeleteMainImage}
                      className="text-xs text-red-500 hover:text-red-700 underline font-bold mt-3 transition-colors"
                    >
                      Xóa ảnh sản phẩm
                    </button>
                  )}
                </div>
              </div>

              {/* Box 2: Album hình ảnh sản phẩm (Gallery) */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h2 className="text-sm font-bold text-slate-800">Album hình ảnh sản phẩm</h2>
                  <div className="flex gap-1 text-slate-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>

                <div className="space-y-4">
                  {images.length > 1 ? (
                    <div className="grid grid-cols-3 gap-3">
                      {images.slice(1).map((url, idx) => {
                        const actualIdx = idx + 1;
                        return (
                          <div key={idx} className="relative group aspect-square rounded-lg border border-slate-200/80 bg-slate-50/50 overflow-hidden shadow-sm hover:border-red-400 transition-all duration-300">
                            <img src={url} alt="" className="w-full h-full object-cover p-1" />
                            <button 
                              type="button" 
                              onClick={() => handleDeleteAlbumImage(actualIdx)}
                              className="absolute top-1.5 right-1.5 bg-red-500/90 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-md"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-slate-400 text-xs italic">
                      Chưa có hình ảnh trong thư viện album.
                    </div>
                  )}

                  <input type="file" ref={albumImagesInputRef} onChange={handleAlbumImagesUpload} multiple accept="image/*" className="hidden" />
                  
                  <button
                    type="button"
                    onClick={() => albumImagesInputRef.current?.click()}
                    disabled={uploadingAlbum}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    <ImagePlus className="w-4 h-4" />
                    {uploadingAlbum ? 'Đang tải lên...' : 'Thêm ảnh vào album'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width variants section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="font-semibold text-slate-700 text-base">Cấu hình các biến thể</h2>
                <p className="text-xs text-slate-500">Mỗi biến thể có thể ghi đè SKU, Giá và Tồn kho riêng.</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowQuickGen(v => !v)}
                  className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded text-xs font-semibold flex items-center gap-1 transition-colors">
                  <Plus className="w-3.5 h-3.5" /> Tạo nhanh
                </button>
                <button type="button" onClick={handleAddVariant}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded text-xs font-semibold flex items-center gap-1 transition-colors">
                  <Plus className="w-3.5 h-3.5" /> Thêm thủ công
                </button>
              </div>
            </div>

            {/* Quick generate panel */}
            {showQuickGen && (
              <div className="mb-5 bg-violet-50 border border-violet-200 rounded-xl p-4">
                <p className="text-xs font-bold text-violet-700 mb-1">Tạo nhanh biến thể từ thuộc tính</p>
                <p className="text-[11px] text-violet-500 mb-3">Nhập nhiều thuộc tính → tự sinh tổ hợp. Vd: Độ dày: <em>0.5, &gt;10, 10-50mm</em></p>
                <div className="space-y-2">
                  {quickGenRows.map((row, ri) => (
                    <div key={ri} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Tên thuộc tính (vd: Độ dày)"
                        value={row.attrName}
                        onChange={e => setQuickGenRows(prev => prev.map((r, i) => i === ri ? { ...r, attrName: e.target.value } : r))}
                        className="w-40 px-2.5 py-1.5 border border-violet-200 rounded-lg outline-none focus:border-violet-500 text-xs"
                      />
                      <span className="text-violet-400 text-xs font-bold">:</span>
                      <input
                        type="text"
                        placeholder="Giá trị cách nhau dấu phẩy (vd: 0.5, >10)"
                        value={row.values}
                        onChange={e => setQuickGenRows(prev => prev.map((r, i) => i === ri ? { ...r, values: e.target.value } : r))}
                        className="flex-1 px-2.5 py-1.5 border border-violet-200 rounded-lg outline-none focus:border-violet-500 text-xs"
                      />
                      {quickGenRows.length > 1 && (
                        <button type="button" onClick={() => setQuickGenRows(prev => prev.filter((_, i) => i !== ri))}
                          className="text-violet-300 hover:text-red-500 transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-3">
                  <button type="button"
                    onClick={() => setQuickGenRows(prev => [...prev, { attrName: '', values: '' }])}
                    className="text-xs text-violet-600 hover:text-violet-800 font-semibold flex items-center gap-1">
                    <Plus className="w-3 h-3" /> Thêm thuộc tính
                  </button>
                  <button type="button" onClick={handleQuickGenerate}
                    className="ml-auto bg-violet-600 hover:bg-violet-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-colors">
                    {(() => {
                      const count = quickGenRows
                        .filter(r => r.attrName.trim() && r.values.trim())
                        .reduce((acc, r) => acc * r.values.split(',').filter(v => v.trim()).length, 1);
                      return `Tạo ${count} biến thể`;
                    })()}
                  </button>
                </div>
              </div>
            )}

            {variants.length === 0 ? (
              <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 text-sm">
                <p className="font-medium">Chưa có biến thể nào.</p>
                <p className="text-xs mt-1 text-slate-400">Nhấn "Thêm biến thể" để cấu hình màu sắc, kích thước...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {variants.map((v: any, i) => {
                  const isExpanded = expandedVariants.includes(i);
                  return (
                  <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
                    {/* Card header */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                      <button type="button" onClick={() => toggleVariantExpand(i)} className="flex items-center gap-2 text-left flex-1 min-w-0">
                        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                        <span className="text-xs font-bold text-slate-600 uppercase tracking-wide truncate">
                          Biến thể #{i + 1}
                          {Object.keys(v.attributes || {}).length > 0 && (
                            <span className="ml-2 font-normal text-slate-400 normal-case tracking-normal">
                              — {Object.entries(v.attributes).map(([k, val]: any) => `${k}: ${val}`).join(', ')}
                            </span>
                          )}
                        </span>
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button type="button" onClick={() => toggleVariantExpand(i)}
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold px-2.5 py-1 rounded hover:bg-indigo-50 transition-colors">
                          {isExpanded ? 'Thu gọn' : 'Sửa'}
                        </button>
                        <button type="button" onClick={() => {
                          if (confirm(`Xóa biến thể #${i + 1}?`)) handleDeleteVariant(i);
                        }}
                          className="text-xs text-red-500 hover:text-red-700 font-semibold px-2.5 py-1 rounded hover:bg-red-50 transition-colors">
                          Xóa
                        </button>
                      </div>
                    </div>

                    {/* Card body — collapsible */}
                    {isExpanded && (
                    <div className="p-4 bg-white space-y-4">
                      {/* Variant name */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-1">Tên biến thể</label>
                        <input type="text" value={v.name}
                          onChange={e => handleUpdateVariantField(i, 'name', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm"
                          placeholder="Tự động từ thuộc tính…"/>
                      </div>

                      {/* Attributes */}
                      <div>
                        <p className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-2">Thuộc tính</p>
                        <div className="flex flex-wrap gap-2 items-center">
                          {Object.entries(v.attributes || {}).map(([attrKey, attrVal]: any) => (
                            <div key={attrKey} className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-200 rounded-lg px-2.5 py-1.5">
                              <select
                                value={attrKey}
                                onChange={e => {
                                  const newName = e.target.value;
                                  const firstVal = definedAttributes.find(a => a.name === newName)?.values[0] || '';
                                  handleUpdateVariantAttribute(i, attrKey, newName, firstVal);
                                }}
                                className="text-xs outline-none bg-transparent font-semibold text-indigo-800 cursor-pointer w-28 border-b border-indigo-200 focus:border-indigo-500 pb-0.5"
                              >
                                {definedAttributes.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                                {!definedAttributes.find(a => a.name === attrKey) && <option value={attrKey}>{attrKey}</option>}
                              </select>
                              <span className="text-indigo-300 text-xs">:</span>
                              <input
                                list={`attr-values-${attrKey}`}
                                value={attrVal}
                                onChange={e => handleUpdateVariantAttribute(i, attrKey, attrKey, e.target.value)}
                                className="text-xs outline-none bg-transparent text-indigo-700 cursor-text w-24 border-b border-indigo-200 focus:border-indigo-500 px-1 placeholder-indigo-300"
                                placeholder="Nhập giá trị..."
                              />
                              
                              {/* Datalists for autocomplete */}
                              <datalist id={`attr-values-${attrKey}`}>
                                {(definedAttributes.find(a => a.name === attrKey)?.values || []).map(opt => (
                                  <option key={opt} value={opt} />
                                ))}
                              </datalist>
                              <button type="button" onClick={() => handleDeleteVariantAttribute(i, attrKey)}
                                className="text-indigo-300 hover:text-red-500 transition-colors ml-0.5">
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                          <button type="button" onClick={() => handleAddVariantAttribute(i)}
                            className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 border border-dashed border-indigo-300 hover:border-indigo-500 rounded-lg px-2.5 py-1.5 transition-colors">
                            <Plus className="w-3 h-3" /> Thêm thuộc tính
                          </button>
                        </div>
                      </div>

                      {/* ERP item code */}
                      <div className="pt-3 border-t border-slate-100">
                        <label className="block text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-1">Mã hàng ERPNext <span className="normal-case font-normal text-slate-300">(nếu khác sản phẩm)</span></label>
                        <input type="text" value={v.erp_item_code || ''}
                          onChange={e => handleUpdateVariantField(i, 'erp_item_code', e.target.value)}
                          placeholder="Vd: 1001002"
                          className="w-full sm:w-48 px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 font-mono text-xs bg-slate-50"/>
                      </div>

                      {/* SKU / Price / Stock / Image */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
                        <div>
                          <label className="block text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-1">Mã SKU <span className="normal-case font-normal text-slate-300">(tự sinh)</span></label>
                          <input type="text" value={v.sku}
                            onChange={e => handleUpdateVariantField(i, 'sku', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 font-mono text-xs bg-slate-50"/>
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-1">Giá bán (₫)</label>
                          <input type="number" value={v.price} placeholder={formData.price}
                            onChange={e => handleUpdateVariantField(i, 'price', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-xs"/>
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-1">Tồn kho</label>
                          <input type="number" value={v.stock_quantity}
                            onChange={e => handleUpdateVariantField(i, 'stock_quantity', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-xs"/>
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-1">Ảnh biến thể</label>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 border border-slate-200 rounded bg-white flex items-center justify-center overflow-hidden shrink-0">
                              {v.image_url ? <img src={v.image_url} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-3.5 h-3.5 text-slate-300" />}
                            </div>
                            {images.length > 0 && (
                              <select value={v.image_url || ''}
                                onChange={e => handleUpdateVariantField(i, 'image_url', e.target.value)}
                                className="flex-1 text-xs px-1.5 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 bg-white">
                                <option value="">(Chung)</option>
                                {images.map((img, idx) => (
                                  <option key={idx} value={img}>Ảnh #{idx + 1}</option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    )}
                  </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Full-width SEO section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4">
            <h2 className="font-semibold text-slate-700 text-base border-b border-slate-100 pb-3">Tối ưu SEO cho sản phẩm</h2>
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
          </div>
        </div>

        {previewMode && (
          <div className="lg:sticky lg:top-6">
            <ProductPreview
              formData={formData}
              images={images}
              tags={tags}
              attributes={getAttributesFromVariants(variants)}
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

      <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-4 font-medium">
        <span>Trang chủ</span>
        <span>/</span>
        <span>Sản phẩm</span>
        <span>/</span>
        <span className="text-slate-600 truncate max-w-[150px]">{formData.name || 'Tên sản phẩm'}</span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          <div className="relative aspect-square border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50/50 flex items-center justify-center p-4">
            {discount && (
              <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-black px-2 py-1 rounded shadow transform -rotate-3">
                GIẢM {discount}%
              </div>
            )}
            <img src={previewImage} alt="Preview" className="max-h-full max-w-full object-contain hover:scale-102 transition-transform duration-300"/>
          </div>

          <div className="p-5 bg-slate-50/30 flex flex-col justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight mb-2">
                {formData.name || 'Tên sản phẩm'}
              </h1>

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

      <div className="bg-white rounded-xl border border-slate-200/60 p-5 shadow-sm">
        <h4 className="font-bold text-slate-800 text-sm mb-4 border-b border-slate-100 pb-2">Chi tiết sản phẩm</h4>
        <div
          className="prose prose-sm max-w-none text-slate-600 text-xs leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formData.description || '<p class="italic text-slate-400">Đang cập nhật nội dung chi tiết...</p>' }}
        />
      </div>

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
