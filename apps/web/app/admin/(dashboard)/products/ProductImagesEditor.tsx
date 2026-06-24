'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowLeft, Plus, Trash2, Save, Star, Loader2,
  CheckCircle, XCircle, GripVertical, ImageOff, Upload,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? '/api' : 'http://localhost:4000/api');

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

interface ProductImage {
  url: string;
  isMain: boolean;
}

interface ProductImagesEditorProps {
  productId: number;
}

export default function ProductImagesEditor({ productId }: ProductImagesEditorProps) {
  const [product, setProduct] = useState<any>(null);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [newUrl, setNewUrl] = useState('');
  const [addError, setAddError] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/products/admin/detail/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProduct(data);
      const imgs: ProductImage[] = (data.images ?? []).map((url: string, idx: number) => ({
        url,
        isMain: idx === 0,
      }));
      setImages(imgs);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleAddImage = () => {
    setAddError('');
    const trimmed = newUrl.trim();
    if (!trimmed) {
      setAddError('Vui lòng nhập URL hình ảnh.');
      return;
    }
    if (!/^https?:\/\/.+\.(jpg|jpeg|png|webp|gif|avif|svg)(\?.*)?$/i.test(trimmed) && !trimmed.startsWith('/')) {
      setAddError('URL phải bắt đầu bằng http:// hoặc https:// và là file ảnh hợp lệ.');
      return;
    }
    if (images.find(i => i.url === trimmed)) {
      setAddError('Hình ảnh này đã có trong danh sách.');
      return;
    }
    setImages(prev => [...prev, { url: trimmed, isMain: prev.length === 0 }]);
    setNewUrl('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setAddError('');
    try {
      const token = await getToken();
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
          try { const e = await res.json(); msg = e.message || e.error || msg; } catch {}
          throw new Error(msg);
        }
        const { url } = await res.json();
        setImages(prev => [...prev, { url, isMain: prev.length === 0 }]);
      }
    } catch (err: any) {
      setAddError('Lỗi upload: ' + err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = (index: number) => {
    setImages(prev => {
      const next = prev.filter((_, i) => i !== index);
      // Nếu xóa ảnh chính, set ảnh đầu tiên còn lại làm ảnh chính
      if (prev[index].isMain && next.length > 0) {
        next[0].isMain = true;
      }
      return next;
    });
  };

  const handleSetMain = (index: number) => {
    setImages(prev => prev.map((img, i) => ({ ...img, isMain: i === index })));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setImages(prev => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  const handleMoveDown = (index: number) => {
    setImages(prev => {
      if (index === prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  };

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      const token = await getToken();
      // Sắp xếp: ảnh chính lên đầu
      const sorted = [...images].sort((a, b) => (b.isMain ? 1 : 0) - (a.isMain ? 1 : 0));
      const urls = sorted.map(i => i.url);
      const res = await fetch(`${API_BASE}/products/admin/${productId}/images`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ images: urls }),
      });
      if (!res.ok) throw new Error('Lưu thất bại');
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2500);
      await loadProduct();
    } catch {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-green-500" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 text-red-500">
        Không tìm thấy sản phẩm.{' '}
        <Link href="/admin/products" className="underline">Quay lại</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/products" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Quản lý hình ảnh sản phẩm</h1>
            <p className="text-sm text-slate-400 font-mono">{product.sku} — {product.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
              <CheckCircle className="w-4 h-4" /> Đã lưu
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="flex items-center gap-1 text-red-500 text-sm font-medium">
              <XCircle className="w-4 h-4" /> Lỗi lưu
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving' || images.length === 0}
            className="flex items-center gap-2 px-5 py-2 bg-slate-900 hover:bg-slate-700 text-white rounded-lg font-semibold text-sm transition-colors disabled:opacity-50"
          >
            {saveStatus === 'saving'
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <Save className="w-4 h-4" />
            }
            Lưu thay đổi
          </button>
        </div>
      </div>

      {/* Hướng dẫn */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        <strong>Quy chuẩn hình ảnh sản phẩm:</strong>
        <ul className="mt-1 space-y-0.5 list-disc list-inside text-blue-600">
          <li>Ảnh vuông, tỷ lệ 1:1, kích thước tối thiểu 800×800 px</li>
          <li>Nền trắng hoặc xám nhạt, sản phẩm chiếm 70–80% diện tích</li>
          <li>Định dạng: JPG (sản phẩm), WebP (tối ưu web), PNG (cần nền trong)</li>
          <li>Ảnh đầu tiên trong danh sách sẽ là ảnh đại diện chính (thumbnail)</li>
        </ul>
      </div>

      {/* Thêm URL ảnh */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Thêm hình ảnh mới
        </h2>
        {/* Upload file */}
        <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden"/>
        <button onClick={() => fileInputRef.current?.click()} disabled={uploading} type="button"
          className="w-full mb-3 flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-green-300 hover:border-green-500 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Upload className="w-4 h-4"/>}
          {uploading ? 'Đang nén và tải lên...' : 'Tải ảnh từ máy tính (tự động nén .webp)'}
        </button>
        <p className="text-xs text-center text-slate-400 mb-3">— hoặc dán URL ảnh bên ngoài —</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={newUrl}
            onChange={e => { setNewUrl(e.target.value); setAddError(''); }}
            placeholder="https://example.com/hinh-san-pham.jpg"
            className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
            onKeyDown={e => e.key === 'Enter' && handleAddImage()}
          />
          <button
            onClick={handleAddImage}
            className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-sm transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Thêm
          </button>
        </div>
        {addError && (
          <p className="text-red-500 text-xs mt-2">{addError}</p>
        )}
      </div>

      {/* Danh sách ảnh */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <h2 className="font-semibold text-slate-700">
            Danh sách hình ảnh ({images.length})
          </h2>
          {images.length > 0 && (
            <p className="text-xs text-slate-400">
              ⭐ = ảnh chính · Dùng ↑↓ để sắp xếp thứ tự hiển thị
            </p>
          )}
        </div>

        {images.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-300">
            <ImageOff className="w-12 h-12 mb-3" />
            <p className="text-sm font-medium">Chưa có hình ảnh nào</p>
            <p className="text-xs mt-1">Thêm URL ảnh ở trên để bắt đầu</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {images.map((img, idx) => (
              <div
                key={img.url + idx}
                className={`flex items-center gap-4 p-4 transition-colors ${
                  img.isMain ? 'bg-green-50/50' : 'hover:bg-slate-50'
                }`}
              >
                {/* Drag handle */}
                <GripVertical className="w-4 h-4 text-slate-300 cursor-grab flex-shrink-0" />

                {/* Index */}
                <span className="text-xs text-slate-400 w-6 text-center font-mono">{idx + 1}</span>

                {/* Preview */}
                <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex-shrink-0 shadow-sm">
                  <Image
                    src={img.url}
                    alt={`Ảnh ${idx + 1}`}
                    fill
                    className="object-cover"
                    sizes="80px"
                    onError={() => {}}
                  />
                  {img.isMain && (
                    <div className="absolute top-1 left-1 bg-yellow-400 rounded-full p-0.5">
                      <Star className="w-2.5 h-2.5 text-white fill-white" />
                    </div>
                  )}
                </div>

                {/* URL */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-slate-600 truncate">{img.url}</p>
                  {img.isMain && (
                    <span className="text-xs text-green-600 font-semibold mt-0.5 block">
                      ✓ Ảnh chính (thumbnail)
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  {/* Move up */}
                  <button
                    onClick={() => handleMoveUp(idx)}
                    disabled={idx === 0}
                    className="p-1.5 rounded hover:bg-slate-200 disabled:opacity-30 text-slate-500 text-xs font-bold transition-colors"
                    title="Lên trên"
                  >
                    ↑
                  </button>
                  {/* Move down */}
                  <button
                    onClick={() => handleMoveDown(idx)}
                    disabled={idx === images.length - 1}
                    className="p-1.5 rounded hover:bg-slate-200 disabled:opacity-30 text-slate-500 text-xs font-bold transition-colors"
                    title="Xuống dưới"
                  >
                    ↓
                  </button>
                  {/* Set main */}
                  {!img.isMain && (
                    <button
                      onClick={() => handleSetMain(idx)}
                      className="p-1.5 rounded hover:bg-yellow-100 text-yellow-500 transition-colors"
                      title="Đặt làm ảnh chính"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  )}
                  {/* Remove */}
                  <button
                    onClick={() => handleRemove(idx)}
                    className="p-1.5 rounded hover:bg-red-50 text-red-400 transition-colors"
                    title="Xóa ảnh này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview grid */}
      {images.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-700 mb-4">Xem trước bố cục</h2>
          <div className="grid grid-cols-4 gap-3">
            {images.slice(0, 8).map((img, idx) => (
              <div
                key={idx}
                className={`relative aspect-square rounded-lg overflow-hidden border-2 ${
                  img.isMain ? 'border-green-400' : 'border-slate-200'
                } bg-slate-100`}
              >
                <Image
                  src={img.url}
                  alt={`Preview ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 25vw, 150px"
                />
                {idx === 0 && (
                  <div className="absolute bottom-1 left-1 bg-green-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                    CHÍNH
                  </div>
                )}
              </div>
            ))}
          </div>
          {images.length > 8 && (
            <p className="text-xs text-slate-400 mt-2">+ {images.length - 8} ảnh khác</p>
          )}
        </div>
      )}
    </div>
  );
}
