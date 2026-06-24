'use client';

import { Save, Building2, Mail, Phone, Shield, Loader2, CheckCircle, AlertCircle, User, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getCustomerProfile, updateCustomerProfileAction, changeMyPasswordAction } from '../../actions/auth';

interface Profile {
  id: number; email: string; phone?: string; fullName: string;
  companyName?: string; taxNumber?: string;
  totalOrders: number; totalSpent: number; loyaltyPoints: number;
  createdAt: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [form, setForm] = useState({ fullName: '', phone: '', companyName: '', taxNumber: '' });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pwShow, setPwShow] = useState({ current: false, next: false, confirm: false });

  useEffect(() => {
    getCustomerProfile().then(p => {
      if (p) {
        setProfile(p);
        setForm({ fullName: p.fullName ?? '', phone: p.phone ?? '', companyName: p.companyName ?? '', taxNumber: p.taxNumber ?? '' });
      }
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    const res = await updateCustomerProfileAction(form);
    setSaving(false);
    if (res.success) {
      setProfile(prev => prev ? { ...prev, ...res.profile } : prev);
      setIsEditing(false);
      setMsg({ type: 'ok', text: 'Cập nhật hồ sơ thành công!' });
    } else {
      setMsg({ type: 'err', text: res.error || 'Lỗi cập nhật' });
    }
    setTimeout(() => setMsg(null), 4000);
  };

  const handleChangePassword = async () => {
    if (pwForm.newPassword.length < 8) {
      setPwMsg({ type: 'err', text: 'Mật khẩu mới phải có ít nhất 8 ký tự' });
      setTimeout(() => setPwMsg(null), 4000);
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: 'err', text: 'Xác nhận mật khẩu không khớp' });
      setTimeout(() => setPwMsg(null), 4000);
      return;
    }
    setPwSaving(true);
    setPwMsg(null);
    const res = await changeMyPasswordAction({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
    setPwSaving(false);
    if (res.success) {
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwMsg({ type: 'ok', text: 'Đổi mật khẩu thành công!' });
    } else {
      setPwMsg({ type: 'err', text: res.error || 'Lỗi đổi mật khẩu' });
    }
    setTimeout(() => setPwMsg(null), 4000);
  };

  const handleCancel = () => {
    if (profile) setForm({ fullName: profile.fullName ?? '', phone: profile.phone ?? '', companyName: profile.companyName ?? '', taxNumber: profile.taxNumber ?? '' });
    setIsEditing(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <Loader2 className="w-8 h-8 animate-spin text-green-500" />
    </div>
  );

  if (!profile) return (
    <div className="text-center py-12 text-slate-500">Không thể tải hồ sơ. Vui lòng thử lại.</div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-heading">Hồ sơ tài khoản</h1>
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-brand-green text-white hover:bg-brand-green-hover transition-colors">
            Chỉnh sửa
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={handleCancel}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 transition-colors">
              Hủy
            </button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-brand-green text-white hover:bg-brand-green-hover disabled:opacity-60 flex items-center gap-2 transition-colors">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        )}
      </div>

      {msg && (
        <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium ${msg.type === 'ok' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {msg.type === 'ok' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          {msg.text}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Đơn hàng', value: profile.totalOrders },
          { label: 'Đã chi', value: profile.totalSpent.toLocaleString('vi-VN') + ' ₫' },
          { label: 'Điểm tích lũy', value: profile.loyaltyPoints.toLocaleString('vi-VN') },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-center">
            <div className="text-xl font-bold text-slate-900 dark:text-white">{s.value}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-full border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400">
              {profile.companyName ? <Building2 className="w-8 h-8" /> : <User className="w-8 h-8" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{profile.fullName}</h2>
              {profile.companyName && <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{profile.companyName}</p>}
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <Shield className="w-3 h-3 text-green-500" />
                Thành viên từ {new Date(profile.createdAt).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Thông tin liên hệ */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Thông tin liên hệ</h3>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Họ và tên</label>
                <input type="text" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                  disabled={!isEditing}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green disabled:bg-slate-50 dark:disabled:bg-slate-800 disabled:text-slate-500 text-sm" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" value={profile.email} disabled
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 text-sm cursor-not-allowed" />
                </div>
                <p className="text-xs text-slate-400 mt-1">Email không thể thay đổi</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Số điện thoại</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    disabled={!isEditing} placeholder="0901 234 567"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green disabled:bg-slate-50 dark:disabled:bg-slate-800 disabled:text-slate-500 text-sm" />
                </div>
              </div>
            </div>

            {/* Thông tin công ty */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Thông tin doanh nghiệp</h3>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tên công ty</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))}
                    disabled={!isEditing} placeholder="Công ty TNHH..."
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green disabled:bg-slate-50 dark:disabled:bg-slate-800 disabled:text-slate-500 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Mã số thuế</label>
                <input type="text" value={form.taxNumber} onChange={e => setForm(f => ({ ...f, taxNumber: e.target.value }))}
                  disabled={!isEditing} placeholder="0123456789"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green disabled:bg-slate-50 dark:disabled:bg-slate-800 disabled:text-slate-500 text-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Đổi mật khẩu */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-3">
          <KeyRound className="w-5 h-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Đổi mật khẩu</h2>
        </div>

        <div className="p-6 space-y-4">
          {pwMsg && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium ${pwMsg.type === 'ok' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {pwMsg.type === 'ok' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              {pwMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Mật khẩu hiện tại */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Mật khẩu hiện tại</label>
              <div className="relative">
                <input
                  type={pwShow.current ? 'text' : 'password'}
                  value={pwForm.currentPassword}
                  onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green text-sm"
                />
                <button type="button" onClick={() => setPwShow(s => ({ ...s, current: !s.current }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                  {pwShow.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Mật khẩu mới */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Mật khẩu mới</label>
              <div className="relative">
                <input
                  type={pwShow.next ? 'text' : 'password'}
                  value={pwForm.newPassword}
                  onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                  placeholder="Tối thiểu 8 ký tự"
                  className="w-full px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green text-sm"
                />
                <button type="button" onClick={() => setPwShow(s => ({ ...s, next: !s.next }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                  {pwShow.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pwForm.newPassword.length > 0 && pwForm.newPassword.length < 8 && (
                <p className="text-xs text-red-500 mt-1">Ít nhất 8 ký tự</p>
              )}
            </div>

            {/* Xác nhận mật khẩu */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Xác nhận mật khẩu mới</label>
              <div className="relative">
                <input
                  type={pwShow.confirm ? 'text' : 'password'}
                  value={pwForm.confirmPassword}
                  onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  placeholder="Nhập lại mật khẩu mới"
                  className="w-full px-4 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-green text-sm"
                />
                <button type="button" onClick={() => setPwShow(s => ({ ...s, confirm: !s.confirm }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                  {pwShow.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pwForm.confirmPassword.length > 0 && pwForm.newPassword !== pwForm.confirmPassword && (
                <p className="text-xs text-red-500 mt-1">Mật khẩu không khớp</p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleChangePassword}
              disabled={pwSaving || !pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword}
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-brand-green text-white hover:bg-brand-green-hover disabled:opacity-60 flex items-center gap-2 transition-colors">
              {pwSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              {pwSaving ? 'Đang lưu...' : 'Đổi mật khẩu'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
