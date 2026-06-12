"use client";

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import { useCartStore } from '../store/cartStore';

function validate(email: string, password: string) {
  const errs: { email?: string; password?: string } = {};
  if (!email) errs.email = 'Vui lòng nhập email';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Email không đúng định dạng';
  if (!password) errs.password = 'Vui lòng nhập mật khẩu';
  else if (password.length < 6) errs.password = 'Mật khẩu phải có ít nhất 6 ký tự';
  return errs;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitted, setSubmitted] = useState(false);

  const errs = validate(email, password);
  const showErr = (f: 'email' | 'password') => (submitted || touched[f]) && !!errs[f];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setServerError('');
    try {
      if (email.endsWith('@remak.vn')) {
        const { loginAdmin } = await import('../actions/auth');
        const res = await loginAdmin({ email, password });
        if (res.success) { router.push('/admin/dashboard'); router.refresh(); }
        else { setServerError(res.error || 'Đăng nhập thất bại'); setLoading(false); }
      } else {
        const { loginCustomer } = await import('../actions/auth');
        const res = await loginCustomer({ email, password });
        if (res.success) {
          const hasCart = useCartStore.getState().items.length > 0;
          router.push(hasCart ? '/checkout' : '/account');
          router.refresh();
        } else { setServerError(res.error || 'Email hoặc mật khẩu không đúng'); setLoading(false); }
      }
    } catch {
      setServerError('Lỗi kết nối, vui lòng thử lại');
      setLoading(false);
    }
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
          <p className="text-white/40 text-xs uppercase tracking-widest mb-4">Đăng nhập tài khoản</p>
          <h2 className="text-white font-black text-4xl xl:text-5xl leading-[1.05] mb-6" style={{ fontFamily: 'var(--font-be-vietnam-pro),sans-serif' }}>
            Chào mừng<br />trở lại!
          </h2>
          <p className="text-white/50 text-base leading-relaxed max-w-sm">
            Theo dõi đơn hàng, tích điểm thành viên và nhận ưu đãi độc quyền dành riêng cho khách hàng Remak.
          </p>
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

      {/* Right — form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-cream dark:bg-slate-950">
        <div className="w-full max-w-md">

          <div className="mb-8">
            <h1 className="text-2xl font-black text-ink dark:text-white" style={{ fontFamily: 'var(--font-be-vietnam-pro),sans-serif' }}>Đăng nhập</h1>
            <p className="text-warm-muted dark:text-slate-400 text-sm mt-1">
              Chưa có tài khoản?{' '}
              <Link href="/register" className="text-brand-green font-semibold hover:underline">Đăng ký ngay</Link>
            </p>
          </div>

          {serverError && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm p-4 mb-6">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {serverError}
            </div>
          )}

          <form onSubmit={handleLogin} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-ink dark:text-slate-200 mb-1.5">Email <span className="text-red-500">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-muted dark:text-slate-500 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, email: true }))}
                  className={`w-full pl-10 pr-4 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none transition-all text-sm ${showErr('email') ? 'border-red-400 dark:border-red-500 focus:ring-2 focus:ring-red-200' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                  placeholder="email@domain.com"
                  autoComplete="email"
                />
              </div>
              {showErr('email') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.email}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-ink dark:text-slate-200">Mật khẩu <span className="text-red-500">*</span></label>
                <Link href="#" className="text-xs text-brand-green hover:underline">Quên mật khẩu?</Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-muted dark:text-slate-500 pointer-events-none" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, password: true }))}
                  className={`w-full pl-10 pr-12 py-3 border bg-white dark:bg-slate-800 dark:text-slate-100 outline-none transition-all text-sm ${showErr('password') ? 'border-red-400 dark:border-red-500 focus:ring-2 focus:ring-red-200' : 'border-warm-border dark:border-slate-600 focus:border-brand-green focus:ring-2 focus:ring-brand-green/15'}`}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-warm-muted dark:text-slate-500 hover:text-ink dark:hover:text-slate-300 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {showErr('password') && <p className="flex items-center gap-1.5 text-red-500 text-xs mt-1.5"><AlertCircle className="w-3 h-3" />{errs.password}</p>}
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input type="checkbox" className="w-4 h-4 rounded border-warm-border text-brand-green focus:ring-brand-green/30" />
              <span className="text-sm text-warm-muted dark:text-slate-400">Ghi nhớ đăng nhập</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-green hover:bg-brand-green-hover text-white font-bold py-3.5 text-sm uppercase tracking-widest transition-colors disabled:opacity-60 mt-2"
            >
              {loading ? 'Đang xử lý...' : 'Đăng nhập'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
