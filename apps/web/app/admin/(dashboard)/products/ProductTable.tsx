"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Edit, Trash2, Search, CheckCircle2, XCircle, Image as ImageIcon } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

export default function ProductTable({ initialProducts }: { initialProducts: any[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Xóa sản phẩm "${name}"?\nHành động này không thể hoàn tác.`)) return;
    setDeletingId(id);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/products/admin/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Xóa thất bại');
      setProducts(prev => prev.filter(p => p.id !== id));
      setSelectedIds(prev => prev.filter(i => i !== id));
    } catch (e: any) {
      alert('Lỗi: ' + e.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Lọc sản phẩm
  const filteredProducts = products.filter(p => {
    const matchesSearch = [p.name, p.sku, p.category].some((field) =>
      field?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesCategory = selectedCategory === 'Tất cả' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredProducts.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Quản lý Sản phẩm</h1>
        <div className="flex items-center gap-3">
          {selectedIds.length > 0 && (
            <button className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              Đồng bộ ERP ({selectedIds.length})
            </button>
          )}
          <Link href="/admin/products/new" className="bg-brand-green hover:bg-brand-green-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" />
            Thêm sản phẩm mới
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Tìm tên sản phẩm..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green"
            />
          </div>
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-slate-200 rounded-lg text-sm px-4 py-2 bg-white focus:outline-none focus:border-brand-green"
          >
            <option value="Tất cả">Tất cả danh mục</option>
            <option value="Cách âm">Cách âm</option>
            <option value="Cách nhiệt">Cách nhiệt</option>
            <option value="Tiêu âm">Tiêu âm</option>
            <option value="Bảo ôn lạnh">Bảo ôn lạnh</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 w-12 text-center">
                  <input 
                    type="checkbox" 
                    className="rounded border-slate-300 text-brand-green focus:ring-brand-green"
                    checked={filteredProducts.length > 0 && selectedIds.length === filteredProducts.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="p-4 font-semibold w-16">Ảnh</th>
                <th className="p-4 font-semibold">Tên sản phẩm</th>
                <th className="p-4 font-semibold text-center">Đồng bộ ERP</th>
                <th className="p-4 font-semibold text-right">Giá / Danh mục</th>
                <th className="p-4 font-semibold text-center">Trạng thái SEO</th>
                <th className="p-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {filteredProducts.map((p: any) => {
                const hasSEO = p.meta_title && p.meta_description;
    // Ensure images is an array; parse if stored as JSON string
    const images = Array.isArray(p.images)
      ? p.images
      : typeof p.images === 'string'
      ? JSON.parse(p.images || '[]')
      : [];
    const isSynced = p.sku && !String(p.sku).startsWith('SKU-');
                
                return (
                <tr key={p.id} className={`hover:bg-slate-50/50 transition-colors ${selectedIds.includes(p.id) ? 'bg-brand-green/5' : ''}`}>
                  <td className="p-4 text-center">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-brand-green focus:ring-brand-green"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => handleSelectOne(p.id)}
                    />
                  </td>
                  <td className="p-4">
                    <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 overflow-hidden relative">
                      {images.length > 0 ? (
                        <Image src={images[0]} alt={p.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">No img</div>
                      )}
                    </div>
                  </td>
                  <td className="p-4 font-medium text-slate-800">
                    <Link href={`/admin/products/${p.id}/edit`} className="hover:text-brand-green transition-colors">
                      {p.name}
                    </Link>
                    <div className="text-xs text-slate-500 font-normal mt-1 line-clamp-1">{p.slug}</div>
                  </td>
                  <td className="p-4 text-center">
                    {isSynced ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
                        <CheckCircle2 className="w-3 h-3" /> Đã đồng bộ
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                        <XCircle className="w-3 h-3" /> Đang chờ
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <div className="font-semibold text-brand-green">{p.price ? p.price.toLocaleString('vi-VN') + ' đ' : 'Liên hệ'}</div>
                    <div className="text-xs text-slate-500 mt-1">{p.category || '---'}</div>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${hasSEO ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                      {hasSEO ? 'Tốt' : 'Thiếu Meta'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Link href={`/admin/products/${p.id}/images`} className="inline-block text-green-600 hover:bg-green-50 p-2 rounded-lg transition-colors mr-1" title="Sửa hình ảnh">
                      <ImageIcon className="w-4 h-4" />
                    </Link>
                    <Link href={`/admin/products/${p.id}/edit`} className="inline-block text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors mr-1" title="Sửa mô tả & SEO">
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      disabled={deletingId === p.id}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-40">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              )})}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-500">
                    Không tìm thấy sản phẩm nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
