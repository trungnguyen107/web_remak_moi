'use client';

import { useState } from 'react';

import { submitContactForm } from '../../actions/forms';

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', need: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const result = await submitContactForm(formData);
      
      if (result.success) {
        setStatus('success');
        setMessage(result.message || 'Thành công!');
        setFormData({ name: '', phone: '', email: '', need: '' }); // reset form
      } else {
        setStatus('error');
        setMessage(result.error || 'Có lỗi xảy ra');
      }
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Lỗi kết nối');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl bg-white/95 backdrop-blur-sm p-6 text-slate-900 shadow-2xl border border-white/20">
      {status === 'success' && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl font-medium text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" /> {message}
        </div>
      )}
      {status === 'error' && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" /> {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-bold text-slate-700">
          Họ và tên *
          <input
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="h-11 rounded-xl border border-slate-200 px-4 outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 font-normal text-slate-800 bg-white placeholder-slate-400 transition-all"
            placeholder="Nguyễn Văn A"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-bold text-slate-700">
          Số điện thoại *
          <input
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="h-11 rounded-xl border border-slate-200 px-4 outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 font-normal text-slate-800 bg-white placeholder-slate-400 transition-all"
            placeholder="09xx xxx xxx"
          />
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-bold text-slate-700">
        Email
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="h-11 rounded-xl border border-slate-200 px-4 outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 font-normal text-slate-800 bg-white placeholder-slate-400 transition-all"
          placeholder="email@company.com"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-bold text-slate-700">
        Nhu cầu *
        <textarea
          required
          value={formData.need}
          onChange={(e) => setFormData({ ...formData, need: e.target.value })}
          className="min-h-[120px] rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 font-normal text-slate-800 bg-white placeholder-slate-400 transition-all resize-none"
          placeholder="Ví dụ: cần chống nóng mái xưởng, tư vấn bảo ôn lạnh, hoặc xử lý âm học cho phòng họp/phòng thu."
        />
      </label>
      <button
        type="submit"
        disabled={status === 'loading'}
        className="inline-flex items-center justify-center rounded-xl bg-brand-green hover:bg-brand-green-hover transition-all px-5 py-3.5 text-sm font-bold text-white uppercase tracking-wider mt-1 disabled:opacity-50 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
      >
        {status === 'loading' ? 'Đang gửi...' : 'Gửi yêu cầu tư vấn →'}
      </button>
    </form>
  );
}
