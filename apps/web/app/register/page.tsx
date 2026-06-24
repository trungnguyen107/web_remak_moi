"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, User, Phone, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { registerCustomer } from '../actions/auth';
import { useCartStore } from '../store/cartStore';

interface Fields { fullName: string; email: string; phone: string; password: string; confirm: string; companyName: string; taxNumber: string; }
interface Errs { fullName?: string; email?: string; phone?: string; password?: string; confirm?: string; companyName?: string; taxNumber?: string; }

function validatePassword(pw: string): string | undefined {
  if (!pw) return 'Vui lòng nhập mật khẩu';
  if (pw.length < 8) return 'Mật khẩu phải có ít nhất 8 ký tự';
  if (!/[A-Z]/.test(pw)) return 'Mật khẩu phải có ít nhất 1 chữ hoa (A-Z)';
  if (!/[a-z]/.test(pw)) return 'Mật khẩu phải có ít nhất 1 chữ thường (a-z)';
  if (!/[0-9]/.test(pw)) return 'Mật khẩu phải có ít nhất 1 chữ số (0-9)';
  if (!/[^A-Za-z0-9]/.test(pw)) return 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt (!@#$...)';
}

function validate(f: Fields): Errs {
  const e: Errs = {};
  if (!f.fullName.trim()) e.fullName = 'Vui lòng nhập họ và tên';
  else if (f.fullName.trim().length < 2) e.fullName = 'Họ tên phải có ít nhất 2 ký tự';

  if (!f.email) e.email = 'Vui lòng nhập email';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Email không đúng định dạng';

  if (f.phone && !/^(0[0-9]{9}|\+84[0-9]{9})$/.test(f.phone.replace(/\s/g, '')))
    e.phone = 'Số điện thoại phải đúng 10 số (VD: 0912345678)';

  const pwErr = validatePassword(f.password);
  if (pwErr) e.password = pwErr;

  if (!f.confirm) e.confirm = 'Vui lòng xác nhận mật khẩu';
  else if (f.confirm !== f.password) e.confirm = 'Mật khẩu xác nhận không khớp';

  return e;
}

function validateWithCompany(f: Fields, customerType: 'personal' | 'company'): Errs {
  const e = validate(f);
  if (customerType === 'company') {
    if (!f.companyName.trim()) e.companyName = 'Vui lòng nhập tên công ty';
    if (!f.taxNumber.trim()) e.taxNumber = 'Vui lòng nhập mã số thuế';
  }
  return e;
}

const pwStrength = (pw: string) => {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
};

const strengthLabel = ['', 'Rất yếu', 'Yếu', 'Trung bình', 'Mạnh', 'Rất mạnh'];
const strengthColor = ['', 'bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-brand-green', 'bg-brand-green'];

export default function RegisterPage() {
  const router = useRouter();
  const [fields, setFields] = useState<Fields>({ fullName: '', email: '', phone: '', password: '', confirm: '', companyName: '', taxNumber: '' });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [customerType, setCustomerType] = useState<'personal' | 'company'>('personal');

  const errs = validateWithCompany(fields, customerType);
  const showErr = (f: keyof Fields) => (submitted || touched[f]) && !!errs[f];
  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) => setFields(p => ({ ...p, [k]: e.target.value }));
  const blur = (k: keyof Fields) => () => setTouched(t => ({ ...t, [k]: true }));
  const strength = pwStrength(fields.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setServerError('');
    const res = await registerCustomer({ 
      email: fields.email, 
      password: fields.password, 
      fullName: fields.fullName, 
      phone: fields.phone || undefined,
      companyName: customerType === 'company' ? fields.companyName : undefined,
      taxNumber: customerType === 'company' ? fields.taxNumber : undefined
    });
    if (res.success) {
      router.push('/');
      router.refresh();
    }
    else { setServerError(res.error || 'Đăng ký thất bại, vui lòng thử lại'); setLoading(false); }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — brand panel */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 bg-ink flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle, #22c55e 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center">
            <img
              src="https://lh3.googleusercontent.com/9x66H6Vcr60VgrrNCO_JTdWZhxLJ9FNSSXTHNV1z3BkDdL6PF6lhZouDgYTz9hZ3-LDvVPaMWb7oWMBsZGm2mR9a97ZWbCCfQkMewIEj0JX1NbzU8vbX34XTFYb3sJ2OOZKoKM3b=w336-h80-no"
              alt="Remak Vietnam — tieuam.com"
              className="h-10 w-auto object-contain brightness-0 invert"
            />
          </Link>
        </div>
        <div className="relative z-10">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-4">Tạo tài khoản mới</p>
          <h2 className="text-white font-black text-4xl xl:text-5xl leading-[1.05] mb-6" style={{ fontFamily: 'var(--font-be-vietnam-pro),sans-serif' }}>
            Trở thành<br />thành viên<br /><span className="text-brand-green">Remak®</span>
          </h2>
          <div className="space-y-3">
            {['Xem báo giá và lịch sử đơn hàng', 'Tích điểm, nhận ưu đãi thành viên', 'Hỗ trợ kỹ thuật ưu tiên 24/7'].map(txt => (
              <div key={txt} className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-brand-green shrink-0" />
                <span className="text-white/60 text-sm">{txt}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[['10.000+', 'Công trình'], ['15+', 'Năm kinh nghiệm'], ['63', 'Tỉnh thành']].map(([num, lbl]) => (
            <div key={lbl} className="border border-white/10 p-4">
              <p className="text-brand-green font-black text-xl">{num}</p>
              <p className="text-white/40 text-xs mt-0.5">{lbl}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 bg-cream dark:bg-slate-950 overflow-y-auto">
        <div className="w-full max-w-md">

          <div className="mb-7">
            <h1 className="text-2xl font-black text-ink dark:text-white" style={{ fontFamily: 'var(--font-be-vietnam-pro),sans-serif' }}>Tạo tài khoản</h1>
            <p className="text-warm-muted dark:text-slate-400 text-sm mt-1">
              Đã có tài khoản?{' '}
              <Link href="/login" className="text-brand-green font-semibold hover:underline">Đăng nhập</Link>
            </p>
          </div>

          {serverError && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm p-4 mb-6">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">

            {/* Segmented control for personal vs company customer */}
            <div className="grid grid-cols-2 gap-4 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => setCustomerType('personal')}
                className={`py-2 text-center font-bold text-sm rounded-lg transition-all ${
                  customerType === 'personal'
                    ? 'bg-white dark:bg-slate-700 text-brand-green shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                }`}
              >
                Khách hàng cá nhân
              </button>
              <button
                type="button"
                onClick={() => setCustomerType('company')}
                className={`py-2 text-center font-bold text-sm rounded-lg transition-all ${
                  customerType === 'company'
                    ? 'bg-white dark:bg-slate-700 text-brand-green shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                }`}
              >
                Doanh nghiệp
              </button>
            </div>

            {customerType === 'company' && (
              <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl mb-4">
                <div>
                  <label className="block text-sm font-semibold text-ink dark:text-slate-200 mb-1.5">Tên công ty <span className="text-red-500">*</span></label>
                  <input type="text" value={fields.companyName} onChange={set('companyName')} onBlur={blur('companyName')}
                    className={`w-full px-4 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none text-sm transition-all ${showErr('companyName') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                    placeholder="Công ty CP Remak Việt Nam" />
                  {showErr('companyName') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.companyName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-ink dark:text-slate-200 mb-1.5">Mã số thuế <span className="text-red-500">*</span></label>
                  <input type="text" value={fields.taxNumber} onChange={set('taxNumber')} onBlur={blur('taxNumber')}
                    className={`w-full px-4 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none text-sm transition-all ${showErr('taxNumber') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                    placeholder="0107283928" />
                  {showErr('taxNumber') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.taxNumber}</p>}
                </div>
              </div>
            )}

            {/* Full name */}
            <div>
              <label className="block text-sm font-semibold text-ink dark:text-slate-200 mb-1.5">Họ và tên <span className="text-red-500">*</span></label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-muted dark:text-slate-500 pointer-events-none" />
                <input type="text" value={fields.fullName} onChange={set('fullName')} onBlur={blur('fullName')}
                  className={`w-full pl-10 pr-4 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none text-sm transition-all ${showErr('fullName') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                  placeholder="Nguyễn Văn A" autoComplete="name" />
              </div>
              {showErr('fullName') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.fullName}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-ink dark:text-slate-200 mb-1.5">Email <span className="text-red-500">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-muted dark:text-slate-500 pointer-events-none" />
                <input type="email" value={fields.email} onChange={set('email')} onBlur={blur('email')}
                  className={`w-full pl-10 pr-4 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none text-sm transition-all ${showErr('email') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                  placeholder="email@domain.com" autoComplete="email" />
              </div>
              {showErr('email') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-ink dark:text-slate-200 mb-1.5">
                Số điện thoại <span className="text-warm-muted font-normal text-xs">(Tùy chọn)</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-muted dark:text-slate-500 pointer-events-none" />
                <input type="tel" value={fields.phone} onChange={set('phone')} onBlur={blur('phone')}
                  className={`w-full pl-10 pr-4 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none text-sm transition-all ${showErr('phone') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                  placeholder="0912 345 678" autoComplete="tel" />
              </div>
              {showErr('phone') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.phone}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-ink dark:text-slate-200 mb-1.5">Mật khẩu <span className="text-red-500">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-muted dark:text-slate-500 pointer-events-none" />
                <input type={showPw ? 'text' : 'password'} value={fields.password} onChange={set('password')} onBlur={blur('password')}
                  className={`w-full pl-10 pr-12 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none text-sm transition-all ${showErr('password') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                  placeholder="Ít nhất 8 ký tự, chữ hoa, số, ký tự đặc biệt" autoComplete="new-password" />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-warm-muted hover:text-ink dark:text-slate-500 dark:hover:text-slate-300 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fields.password && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? strengthColor[strength] : 'bg-warm-border dark:bg-slate-700'}`} />
                    ))}
                  </div>
                  <p className={`text-xs font-medium ${strength <= 2 ? 'text-red-500' : strength <= 3 ? 'text-yellow-500' : 'text-brand-green'}`}>
                    {strengthLabel[strength]}
                  </p>
                </div>
              )}
              {showErr('password') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.password}</p>}
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-sm font-semibold text-ink dark:text-slate-200 mb-1.5">Xác nhận mật khẩu <span className="text-red-500">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-muted dark:text-slate-500 pointer-events-none" />
                <input type={showConfirm ? 'text' : 'password'} value={fields.confirm} onChange={set('confirm')} onBlur={blur('confirm')}
                  className={`w-full pl-10 pr-12 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none text-sm transition-all ${showErr('confirm') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : fields.confirm && fields.confirm === fields.password ? 'border-brand-green focus:ring-2 focus:ring-brand-green/15' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                  placeholder="••••••••" autoComplete="new-password" />
                <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-warm-muted hover:text-ink dark:text-slate-500 dark:hover:text-slate-300 transition-colors">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {fields.confirm && fields.confirm === fields.password && (
                  <CheckCircle2 className="absolute right-10 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-green" />
                )}
              </div>
              {showErr('confirm') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.confirm}</p>}
            </div>

            <p className="text-xs text-warm-muted dark:text-slate-500 leading-relaxed pt-1">
              Bằng cách đăng ký, bạn đồng ý với{' '}
              <Link href="#" className="text-brand-green hover:underline">Điều khoản sử dụng</Link>
              {' '}và{' '}
              <Link href="#" className="text-brand-green hover:underline">Chính sách bảo mật</Link>.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-green hover:bg-brand-green-hover text-white font-bold py-3.5 text-sm uppercase tracking-widest transition-colors disabled:opacity-60"
            >
              {loading ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
