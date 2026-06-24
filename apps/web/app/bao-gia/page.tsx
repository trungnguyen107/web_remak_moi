"use client";

import { useCartStore } from '../store/cartStore';
import { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Paperclip, X, MessageCircle, ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import { useI18n } from '../components/I18nProvider';

import { submitQuotation } from '../actions/forms';
import { useEffect } from 'react';
import { getCustomerSession } from '../actions/auth';

export default function QuotePage() {
  const { items, clearCart, removeItem, updateQuantity } = useCartStore();
  const { formatPrice } = useI18n();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    company: '',
    note: ''
  });

  useEffect(() => {
    getCustomerSession().then(user => {
      if (user) {
        setFormData(f => ({
          ...f,
          fullName: f.fullName || user.fullName || '',
          email: f.email || user.email || '',
          phone: f.phone || user.phone || '',
        }));
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    // Simulate file upload delay
    if (attachedFile) {
      await new Promise(r => setTimeout(r, 800));
    }

    try {
      const payload = {
        ...formData,
        notes: formData.note + (attachedFile ? '\n\n(Có đính kèm file)' : '')
      };
      
      const numericItems = items
        .filter(item => typeof item.price === 'number')
        .map(item => ({ name: item.name, price: item.price as number, quantity: item.quantity }));
      const res = await submitQuotation(payload, numericItems);

      if (!res.success) throw new Error(res.error || 'Có lỗi xảy ra');
      
      setStatus('success');
      clearCart();
    } catch (error) {
      setStatus('error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFile(e.target.files[0]);
    }
  };

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-200 transform transition-all duration-500 scale-100 opacity-100">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-heading mb-3">Gửi yêu cầu thành công!</h1>
          <p className="text-slate-600 mb-8 leading-relaxed">
            Cảm ơn bạn đã quan tâm đến giải pháp của Remak. Yêu cầu báo giá đã được ghi nhận. Hãy nhấn vào nút Zalo bên dưới để trao đổi trực tiếp với Kỹ sư ngay bây giờ.
          </p>
          
          <div className="flex flex-col gap-3">
            <a 
              href="https://zalo.me/746953828635673162" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 bg-[#0068FF] hover:bg-[#0052cc] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              Tiếp tục Chat qua Zalo OA
            </a>
            <Link 
              href="/"
              className="w-full py-3.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-green mb-8 transition-colors group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Quay lại mua sắm
        </Link>
        
        <h1 className="text-3xl font-bold text-slate-900 font-heading mb-8">Xác nhận Yêu cầu Báo giá</h1>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Thông tin liên hệ & Dự án</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Họ và tên *</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all"
                      placeholder="Nguyễn Văn A"
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Số điện thoại / Zalo *</label>
                    <input 
                      required
                      type="tel" 
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all"
                      placeholder="0912 345 678"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Email</label>
                    <input 
                      type="email" 
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all"
                      placeholder="email@congty.com"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Tên công ty / Dự án</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all"
                      placeholder="Công ty CP Xây Dựng..."
                      value={formData.company}
                      onChange={e => setFormData({...formData, company: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Ghi chú thêm (Yêu cầu kỹ thuật, diện tích...)</label>
                  <textarea 
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all resize-none"
                    placeholder="Mô tả thêm về yêu cầu thi công hoặc quy cách đặc biệt..."
                    value={formData.note}
                    onChange={e => setFormData({...formData, note: e.target.value})}
                  />
                </div>

                {/* File Upload Section */}
                <div className="space-y-2 p-4 border border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand-orange/10 flex items-center justify-center text-brand-orange">
                        <Paperclip className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Đính kèm bản vẽ / Bảng bóc tách khối lượng</h4>
                        <p className="text-xs text-slate-500">Hỗ trợ PDF, CAD, Excel, Word (Tối đa 25MB)</p>
                      </div>
                    </div>
                    
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.dwg,.dxf"
                    />
                    
                    {!attachedFile && (
                      <button 
                        type="button" 
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-white border border-slate-200 text-sm font-semibold text-slate-700 rounded-lg hover:border-brand-orange hover:text-brand-orange transition-colors"
                      >
                        Chọn File
                      </button>
                    )}
                  </div>

                  {attachedFile && (
                    <div className="mt-3 flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200">
                      <div className="flex items-center gap-2 truncate">
                        <Paperclip className="w-4 h-4 text-brand-orange flex-shrink-0" />
                        <span className="text-sm font-medium text-slate-700 truncate">{attachedFile.name}</span>
                        <span className="text-xs text-slate-400">({(attachedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setAttachedFile(null)}
                        className="text-slate-400 hover:text-red-500 p-1 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {status === 'error' && (
                  <p className="text-red-500 text-sm font-medium">Có lỗi xảy ra khi gửi yêu cầu. Vui lòng thử lại sau.</p>
                )}

                <div className="mt-6">
                  <p className="text-sm text-slate-500 text-center mb-4">Sau khi gửi yêu cầu, bạn có thể tiếp tục liên hệ Zalo OA để trao đổi trực tiếp.</p>
                  <button 
                    type="submit"
                    disabled={status === 'loading' || items.length === 0}
                    className="w-full py-4 px-6 bg-brand-orange hover:bg-orange-600 text-white font-bold text-lg rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {status === 'loading' ? (
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                      <MessageCircle className="w-6 h-6" />
                    )}
                    {status === 'loading' ? 'ĐANG XỬ LÝ...' : 'GỬI BÁO GIÁ & LIÊN HỆ ZALO OA'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 sticky top-28">
              <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Vật tư dự kiến báo giá ({items.reduce((acc, item) => acc + item.quantity, 0)})</h2>
              
              {items.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium mb-6">Chưa có sản phẩm nào</p>
                  <Link 
                    href="/"
                    className="inline-flex items-center justify-center px-6 py-2.5 bg-brand-orange text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors shadow-sm"
                  >
                    Tiếp tục chọn sản phẩm
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
                    {items.map((item) => {
                      let imgSrc = item.image || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop';
                      if (typeof item.image === 'string' && item.image.startsWith('[')) {
                        try {
                          const parsed = JSON.parse(item.image);
                          if (Array.isArray(parsed) && parsed.length > 0) {
                            imgSrc = parsed[0];
                          }
                        } catch { /* ignore */ }
                      }
                      
                      return (
                      <li key={item.id} className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-colors">
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                          <Image src={imgSrc} alt={item.name} fill className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <h3 className="font-bold text-slate-800 text-sm line-clamp-2 leading-snug">{item.name}</h3>
                          <div className="flex items-center justify-between mt-1.5">
                            <div className="flex items-center border border-slate-200 rounded-md bg-white">
                              <button 
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="p-1 text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-medium text-slate-900">{item.quantity}</span>
                              <button 
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="p-1 text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-sm font-bold text-brand-orange">
                              {formatPrice(item.price)}
                            </span>
                            <button 
                              type="button" 
                              onClick={() => removeItem(item.id)}
                              className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded transition-colors"
                              title="Xóa sản phẩm"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    )})}
                  </ul>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-center">
                    <Link href="/" className="text-sm font-semibold text-brand-orange hover:text-orange-600 flex items-center gap-1 transition-colors bg-orange-50 px-4 py-2 rounded-lg hover:bg-orange-100">
                      + Thêm sản phẩm khác
                    </Link>
                  </div>
                </>
              )}

              <div className="mt-8 bg-brand-orange/5 rounded-xl p-5 border border-brand-orange/10">
                <h4 className="font-bold text-brand-orange mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Quy trình Báo giá sỉ:
                </h4>
                <ul className="text-sm text-slate-700 space-y-3">
                  <li className="flex gap-3 items-start">
                    <span className="w-5 h-5 rounded-full bg-brand-orange text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
                    Nhận yêu cầu và bảng vật tư dự kiến của Quý khách
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="w-5 h-5 rounded-full bg-brand-orange text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
                    Kỹ sư tính toán định mức chiết khấu theo khối lượng
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="w-5 h-5 rounded-full bg-brand-orange text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
                    Trao đổi trực tiếp qua Zalo OA và gửi bảng dự toán
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
