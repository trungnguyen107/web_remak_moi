"use client";

import { useCartStore } from '../store/cartStore';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, MessageCircle, ShoppingCart, Trash2, Plus, Minus, Banknote, Building2, UserPlus, LogIn, Wallet, CreditCard, AlertCircle, Tag, X } from 'lucide-react';
import { useI18n } from '../components/I18nProvider';
import { getCustomerSession, checkoutAction, validateDiscountAction, getCustomerProfile } from '../actions/auth';

type AuthStatus = 'loading' | 'guest' | 'customer';

interface FormErrors { fullName?: string; phone?: string; email?: string; address?: string; companyName?: string; taxNumber?: string; }

function validateCheckout(data: { fullName: string; phone: string; email: string; company: string; companyName: string; taxNumber: string }, customerType: 'personal' | 'company'): FormErrors {
  const e: FormErrors = {};
  if (!data.fullName.trim()) e.fullName = 'Vui lòng nhập họ và tên';
  else if (data.fullName.trim().length < 2) e.fullName = 'Họ tên phải có ít nhất 2 ký tự';

  if (!data.phone.trim()) e.phone = 'Vui lòng nhập số điện thoại';
  else if (!/^(0[0-9]{9}|\+84[0-9]{9})$/.test(data.phone.replace(/\s/g, '')))
    e.phone = 'Số điện thoại phải đúng 10 số (VD: 0912345678)';

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    e.email = 'Email không đúng định dạng';

  if (!data.company.trim()) e.address = 'Vui lòng nhập địa chỉ giao hàng';
  else if (data.company.trim().length < 10) e.address = 'Địa chỉ phải có ít nhất 10 ký tự';

  if (customerType === 'company') {
    if (!data.companyName.trim()) e.companyName = 'Vui lòng nhập tên công ty';
    if (!data.taxNumber.trim()) e.taxNumber = 'Vui lòng nhập mã số thuế';
  }

  return e;
}

const GUEST_PAYMENT_METHODS = [
  { id: 'cod', icon: Banknote, label: 'Thanh toán khi nhận hàng', sub: 'COD — Trả tiền mặt khi nhận hàng' },
  { id: 'bank', icon: Building2, label: 'Chuyển khoản / VietQR', sub: 'Techcombank — Tự động sinh mã VietQR' },
  { id: 'momo', icon: Wallet, label: 'Ví MoMo (Quét QR)', sub: 'Thanh toán qua ví điện tử MoMo' },
  { id: 'zalopay', icon: CreditCard, label: 'ZaloPay (Quét QR)', sub: 'Thanh toán qua ví ZaloPay' },
];

const CUSTOMER_PAYMENT_METHODS = [
  { id: 'cod', icon: Banknote, label: 'Thanh toán khi nhận hàng', sub: 'COD — Trả tiền mặt khi nhận hàng' },
  { id: 'bank', icon: Building2, label: 'Chuyển khoản / VietQR', sub: 'Techcombank — Tự động sinh mã VietQR' },
  { id: 'momo', icon: Wallet, label: 'Ví MoMo (Quét QR)', sub: 'Thanh toán qua ví điện tử MoMo' },
  { id: 'zalopay', icon: CreditCard, label: 'ZaloPay (Quét QR)', sub: 'Thanh toán qua ví ZaloPay' },
  { id: 'card', icon: CreditCard, label: 'Thẻ tín dụng/Ghi nợ', sub: 'Thêm thẻ Visa, Mastercard, JCB' },
];

export default function CheckoutPage() {
  const { items, clearCart, removeItem, updateQuantity } = useCartStore();
  const { formatPrice } = useI18n();
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');
  const [userInfo, setUserInfo] = useState<{ id: number; email: string; fullName: string; phone: string } | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [orderResult, setOrderResult] = useState<{ orderNumber?: string; paymentMethod?: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<'fullName'|'phone'|'email'|'address'|'companyName'|'taxNumber', boolean>>>({});
  const [customerType, setCustomerType] = useState<'personal' | 'company'>('personal');

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    company: '',
    note: '',
    paymentMethod: 'cod',
    companyName: '',
    taxNumber: '',
  });

  const [discountInput, setDiscountInput] = useState('');
  const [discountLoading, setDiscountLoading] = useState(false);
  const [discountError, setDiscountError] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string; discountAmount: number; description?: string;
  } | null>(null);

  useEffect(() => {
    getCustomerSession().then(user => {
      if (user) {
        setUserInfo(user as any);
        setAuthStatus('customer');
        getCustomerProfile().then(profile => {
          setFormData(f => ({
            ...f,
            fullName: f.fullName || user.fullName || profile?.full_name || '',
            email: f.email || user.email || profile?.email || '',
            phone: f.phone || (user as any).phone || profile?.phone || '',
            companyName: profile?.company_name || '',
            taxNumber: profile?.tax_number || '',
          }));
          if (profile?.company_name || profile?.tax_number) {
            setCustomerType('company');
          }
        });
      } else {
        setAuthStatus('guest');
      }
    });
  }, []);

  const paymentMethods = authStatus === 'customer' ? CUSTOMER_PAYMENT_METHODS : GUEST_PAYMENT_METHODS;
  const formErrors = validateCheckout(formData, customerType);
  const hasErrors = Object.keys(formErrors).length > 0;
  const showErr = (f: keyof FormErrors) => (submitted || !!touched[f]) && !!formErrors[f];
  const blur = (f: keyof typeof touched) => () => setTouched(t => ({ ...t, [f]: true }));

  const subtotalForDiscount = items.reduce((acc, i) => acc + (typeof i.price === 'number' ? i.price * i.quantity : 0), 0);

  const handleApplyDiscount = async () => {
    if (!discountInput.trim()) return;
    setDiscountLoading(true);
    setDiscountError('');
    const r = await validateDiscountAction(discountInput.trim(), subtotalForDiscount);
    setDiscountLoading(false);
    if (r.valid) {
      setAppliedDiscount({ code: r.code, discountAmount: r.discountAmount, description: r.description });
      setDiscountInput('');
    } else {
      setDiscountError(r.error || 'Mã không hợp lệ');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasErrors) return;
    setStatus('loading');

    const result = await checkoutAction({
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      address: formData.company,
      note: formData.note,
      paymentMethod: formData.paymentMethod,
      discountCode: appliedDiscount?.code,
      companyName: customerType === 'company' ? formData.companyName : undefined,
      taxNumber: customerType === 'company' ? formData.taxNumber : undefined,
      items: items.map(i => {
        const hasVariant = String(i.id).includes('-v');
        const [productPart, variantPart] = String(i.id).split('-v');
        return {
          id: Number(productPart),
          ...(hasVariant && variantPart ? { variantId: Number(variantPart) } : {}),
          name: i.name,
          quantity: i.quantity,
          price: typeof i.price === 'number' ? i.price : 0,
        };
      }) as any
    });

    if (result.success) {
      setOrderResult({ orderNumber: result.orderNumber, paymentMethod: formData.paymentMethod });
      setStatus('success');
      clearCart();
    } else {
      console.error('Checkout error:', result.error);
      setStatus('error');
    }
  };

  if (status === 'success') {
    const pm = orderResult?.paymentMethod || 'cod';
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 text-center border border-slate-200 dark:border-slate-700">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-heading mb-2">Đặt hàng thành công!</h1>
          {orderResult?.orderNumber && (
            <p className="text-sm text-slate-500 mb-4">Mã đơn hàng: <span className="font-bold text-brand-green">{orderResult.orderNumber}</span></p>
          )}

          {pm === 'bank' && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-left text-sm text-blue-900 space-y-2 mb-6">
              <p className="font-bold text-base flex items-center gap-2"><Building2 className="w-5 h-5" /> Thông tin chuyển khoản</p>
              <div className="bg-white rounded-lg p-4 space-y-1.5 border border-blue-100">
                <p>Ngân hàng: <strong>Techcombank</strong></p>
                <p>Số tài khoản: <strong className="text-blue-700 text-base">19038273982739</strong></p>
                <p>Chủ tài khoản: <strong>CÔNG TY CP REMAK VIỆT NAM</strong></p>
                <p>Nội dung CK: <strong className="text-blue-700">{orderResult?.orderNumber}</strong></p>
              </div>
              <div className="flex justify-center pt-2">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`Techcombank|19038273982739|CONG TY CP REMAK VIET NAM|${orderResult?.orderNumber}`)}`}
                  alt="QR Chuyển khoản"
                  className="w-48 h-48 rounded-lg border border-blue-200"
                />
              </div>
              <p className="text-xs text-center text-blue-600">Quét mã QR bằng ứng dụng ngân hàng để thanh toán nhanh</p>
            </div>
          )}

          {pm === 'cod' && (
            <p className="text-slate-600 mb-6 leading-relaxed">
              Đơn hàng sẽ được giao đến bạn. Vui lòng thanh toán khi nhận hàng.
            </p>
          )}

          <div className="flex flex-col gap-3">
            <a
              href="https://zalo.me/746953828635673162"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 bg-[#0068FF] hover:bg-[#0052cc] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              Chat với Kỹ sư qua Zalo ngay
            </a>

            {authStatus === 'customer' ? (
              <Link
                href="/account/orders"
                className="w-full py-3.5 px-4 bg-brand-green hover:bg-green-700 text-white font-bold rounded-xl transition-colors"
              >
                Xem đơn hàng của tôi
              </Link>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 space-y-3">
                <p className="font-semibold">Đăng ký tài khoản để theo dõi đơn hàng</p>
                <p className="text-xs text-amber-600">Tạo tài khoản với email bạn vừa cung cấp để xem lịch sử đơn hàng và nhận ưu đãi thành viên.</p>
                <div className="flex gap-2">
                  <Link
                    href="/register"
                    className="flex-1 py-2.5 px-3 bg-brand-green hover:bg-green-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <UserPlus className="w-4 h-4" /> Đăng ký ngay
                  </Link>
                  <Link
                    href="/login"
                    className="flex-1 py-2.5 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <LogIn className="w-4 h-4" /> Đã có tài khoản
                  </Link>
                </div>
              </div>
            )}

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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-green mb-8 transition-colors group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Quay lại mua sắm
        </Link>

        <h1 className="text-3xl font-bold text-slate-900 dark:text-white font-heading mb-8">Thanh toán Đơn hàng</h1>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Cột thông tin khách hàng */}
          <div className="lg:col-span-7">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800">

              {/* Auth status banner */}
              {authStatus === 'guest' && (
                <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                  <div className="shrink-0 w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                    <UserPlus className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold text-amber-800">Đặt hàng không cần đăng nhập</p>
                    <p className="text-amber-600 mt-0.5">
                      <Link href="/login" className="underline font-medium">Đăng nhập</Link> để xem lại đơn hàng và nhận ưu đãi thành viên.
                    </p>
                  </div>
                </div>
              )}

              {authStatus === 'customer' && userInfo && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                  <p className="text-sm text-green-800">
                    Đăng nhập với: <strong>{userInfo.email}</strong>
                  </p>
                </div>
              )}

              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">Thông tin giao hàng</h2>

              {/* Segmented control for personal vs company customer */}
              <div className="grid grid-cols-2 gap-4 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => setCustomerType('personal')}
                  className={`py-2.5 text-center font-bold text-sm rounded-lg transition-all ${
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
                  className={`py-2.5 text-center font-bold text-sm rounded-lg transition-all ${
                    customerType === 'company'
                      ? 'bg-white dark:bg-slate-700 text-brand-green shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                  }`}
                >
                  Mua cho công ty / doanh nghiệp
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {customerType === 'company' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tên công ty <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        className={`w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-lg border outline-none transition-all ${showErr('companyName') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green'}`}
                        placeholder="Công ty CP Remak Việt Nam"
                        value={formData.companyName}
                        onChange={e => setFormData({...formData, companyName: e.target.value})}
                        onBlur={blur('companyName')}
                      />
                      {showErr('companyName') && <p className="flex items-center gap-1 text-red-500 text-xs"><AlertCircle className="w-3 h-3" />{formErrors.companyName}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mã số thuế <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        className={`w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-lg border outline-none transition-all ${showErr('taxNumber') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green'}`}
                        placeholder="0107283928"
                        value={formData.taxNumber}
                        onChange={e => setFormData({...formData, taxNumber: e.target.value})}
                        onBlur={blur('taxNumber')}
                      />
                      {showErr('taxNumber') && <p className="flex items-center gap-1 text-red-500 text-xs"><AlertCircle className="w-3 h-3" />{formErrors.taxNumber}</p>}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Họ và tên <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      className={`w-full px-4 py-3 rounded-lg border outline-none transition-all ${showErr('fullName') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green'}`}
                      placeholder="Nguyễn Văn A"
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                      onBlur={blur('fullName')}
                    />
                    {showErr('fullName') && <p className="flex items-center gap-1 text-red-500 text-xs"><AlertCircle className="w-3 h-3" />{formErrors.fullName}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Số điện thoại <span className="text-red-500">*</span></label>
                    <input
                      type="tel"
                      className={`w-full px-4 py-3 rounded-lg border outline-none transition-all ${showErr('phone') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green'}`}
                      placeholder="0912345678"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      onBlur={blur('phone')}
                    />
                    {showErr('phone') && <p className="flex items-center gap-1 text-red-500 text-xs"><AlertCircle className="w-3 h-3" />{formErrors.phone}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email</label>
                    <input
                      type="email"
                      className={`w-full px-4 py-3 rounded-lg border outline-none transition-all ${showErr('email') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green'}`}
                      placeholder="email@domain.com"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      onBlur={blur('email')}
                    />
                    {showErr('email') && <p className="flex items-center gap-1 text-red-500 text-xs"><AlertCircle className="w-3 h-3" />{formErrors.email}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Địa chỉ giao hàng <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      className={`w-full px-4 py-3 rounded-lg border outline-none transition-all ${showErr('address') ? 'border-red-400 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green'}`}
                      placeholder="Số nhà, tên đường, phường/xã..."
                      value={formData.company}
                      onChange={e => setFormData({...formData, company: e.target.value})}
                      onBlur={blur('address')}
                    />
                    {showErr('address') && <p className="flex items-center gap-1 text-red-500 text-xs"><AlertCircle className="w-3 h-3" />{formErrors.address}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Ghi chú đơn hàng (Tùy chọn)</label>
                  <textarea
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all resize-none"
                    placeholder="Ghi chú thêm về thời gian nhận hàng hoặc chỉ dẫn giao hàng..."
                    value={formData.note}
                    onChange={e => setFormData({...formData, note: e.target.value})}
                  />
                </div>

                {/* Mã giảm giá */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-brand-green" /> Mã giảm giá (Tùy chọn)
                  </label>
                  {appliedDiscount ? (
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div>
                        <span className="text-sm font-bold text-green-700">{appliedDiscount.code}</span>
                        {appliedDiscount.description && <span className="text-xs text-green-600 ml-2">{appliedDiscount.description}</span>}
                        <p className="text-xs text-green-600 mt-0.5">Giảm {appliedDiscount.discountAmount.toLocaleString('vi-VN')}đ</p>
                      </div>
                      <button type="button" onClick={() => setAppliedDiscount(null)} className="text-slate-400 hover:text-red-500 p-1">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all uppercase text-sm"
                        placeholder="Nhập mã giảm giá..."
                        value={discountInput}
                        onChange={e => { setDiscountInput(e.target.value.toUpperCase()); setDiscountError(''); }}
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleApplyDiscount())}
                      />
                      <button
                        type="button"
                        onClick={handleApplyDiscount}
                        disabled={discountLoading || !discountInput.trim()}
                        className="px-4 py-2.5 bg-brand-green hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        {discountLoading ? '...' : 'Áp dụng'}
                      </button>
                    </div>
                  )}
                  {discountError && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle className="w-3 h-3" />{discountError}</p>}
                </div>

                {/* Phương thức thanh toán */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 block">
                    Phương thức thanh toán <span className="text-red-500">*</span>
                  </label>

                  {authStatus === 'loading' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[1, 2].map(i => (
                        <div key={i} className="h-20 rounded-lg border-2 border-slate-100 bg-slate-50 animate-pulse" />
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {paymentMethods.map(({ id, icon: Icon, label, sub }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setFormData(f => ({ ...f, paymentMethod: id }))}
                            className={`flex items-start gap-3 p-4 border-2 text-left transition-all rounded-lg ${
                              formData.paymentMethod === id
                                ? 'border-brand-green bg-brand-green/5'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${formData.paymentMethod === id ? 'bg-brand-green text-white' : 'bg-slate-100 text-slate-500'}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className={`text-sm font-bold leading-snug ${formData.paymentMethod === id ? 'text-brand-green' : 'text-slate-800'}`}>{label}</p>
                              <p className="text-xs text-slate-500 mt-0.5 leading-snug">{sub}</p>
                            </div>
                            <div className={`ml-auto w-4 h-4 rounded-full border-2 shrink-0 mt-1 flex items-center justify-center ${formData.paymentMethod === id ? 'border-brand-green' : 'border-slate-300'}`}>
                              {formData.paymentMethod === id && <div className="w-2 h-2 rounded-full bg-brand-green" />}
                            </div>
                          </button>
                        ))}
                      </div>

                      {authStatus === 'guest' && (
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                          <LogIn className="w-3.5 h-3.5 shrink-0" />
                          <Link href="/login" className="text-brand-green underline font-medium">Đăng nhập</Link> để dùng thêm ví MoMo, ZaloPay.
                        </p>
                      )}
                    </>
                  )}

                  {formData.paymentMethod === 'bank' && authStatus !== 'loading' && (
                    <div className="bg-blue-50 border border-blue-200 p-4 text-sm text-blue-900 space-y-1 rounded-lg">
                      <p className="font-bold">Thông tin chuyển khoản:</p>
                      <p>Ngân hàng: <strong>Techcombank</strong></p>
                      <p>Số tài khoản: <strong>19038273982739</strong></p>
                      <p>Chủ tài khoản: <strong>CÔNG TY CP REMAK VIỆT NAM</strong></p>
                      <p>Nội dung: <strong>Họ tên + SĐT + Đặt hàng</strong></p>
                    </div>
                  )}
                </div>

                {status === 'error' && (
                  <p className="text-red-500 text-sm font-medium">Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại sau.</p>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading' || items.length === 0 || authStatus === 'loading'}
                  className="w-full py-4 px-6 bg-brand-green hover:bg-green-700 text-white font-bold text-lg rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mt-2 flex items-center justify-center"
                >
                  {status === 'loading' ? (
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : null}
                  {status === 'loading' ? 'ĐANG XỬ LÝ...' : 'XÁC NHẬN ĐẶT HÀNG'}
                </button>
              </form>
            </div>
          </div>

          {/* Cột tóm tắt đơn hàng */}
          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800 sticky top-28">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">Vật tư dự kiến ({items.reduce((acc, item) => acc + item.quantity, 0)})</h2>

              {items.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium mb-6">Chưa có sản phẩm nào</p>
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center px-6 py-2.5 bg-brand-green text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                  >
                    Tiếp tục chọn sản phẩm
                  </Link>
                </div>
              ) : (() => {
                const subtotal = items.reduce((acc, item) => {
                  const p = typeof item.price === 'number' ? item.price : 0;
                  return acc + p * item.quantity;
                }, 0);
                const hasContactItems = items.some(i => typeof i.price !== 'number');
                return (
                  <>
                    <ul className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
                      {items.map((item) => {
                        const unitPrice = typeof item.price === 'number' ? item.price : null;
                        const lineTotal = unitPrice !== null ? unitPrice * item.quantity : null;
                        return (
                          <li key={item.id} className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-colors">
                            <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 border border-slate-200 dark:border-slate-700">
                              <Image src={item.image} alt={item.name} fill className="object-cover" />
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm line-clamp-2 leading-snug">{item.name}</h3>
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
                                <div className="flex items-center gap-3">
                                  <div className="text-right">
                                    {lineTotal !== null ? (
                                      <>
                                        <p className="text-sm font-bold text-brand-orange">{formatPrice(lineTotal)}</p>
                                        {item.quantity > 1 && (
                                          <p className="text-xs text-slate-400">{formatPrice(item.price)} × {item.quantity}</p>
                                        )}
                                      </>
                                    ) : (
                                      <p className="text-sm font-bold text-slate-500">Liên hệ</p>
                                    )}
                                  </div>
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
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex justify-center">
                      <Link href="/" className="text-sm font-semibold text-brand-green hover:text-green-700 flex items-center gap-1 transition-colors bg-green-50 px-4 py-2 rounded-lg hover:bg-green-100">
                        + Thêm sản phẩm khác
                      </Link>
                    </div>

                    {/* Tổng tiền */}
                    <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
                      {hasContactItems && (
                        <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          Một số sản phẩm cần liên hệ để báo giá — nhân viên sẽ xác nhận sau khi đặt hàng.
                        </p>
                      )}
                      <div className="flex justify-between text-sm text-slate-500">
                        <span>Tạm tính ({items.reduce((a, i) => a + i.quantity, 0)} sản phẩm)</span>
                        <span className="font-medium text-slate-700">
                          {subtotal > 0 ? formatPrice(subtotal) : '—'}
                          {hasContactItems && subtotal > 0 && <span className="text-xs ml-1">(+ Liên hệ)</span>}
                        </span>
                      </div>
                      {appliedDiscount && appliedDiscount.discountAmount > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                          <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> {appliedDiscount.code}</span>
                          <span className="font-semibold">-{formatPrice(appliedDiscount.discountAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm text-slate-500">
                        <span>Phí vận chuyển</span>
                        <span className="text-brand-green font-medium">Miễn phí</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                        <span className="font-bold text-slate-900 text-base">Tổng cộng</span>
                        <div className="text-right">
                          {subtotal > 0 ? (
                            <p className="text-xl font-black text-brand-green">{formatPrice(Math.max(0, subtotal - (appliedDiscount?.discountAmount || 0)))}</p>
                          ) : (
                            <p className="text-base font-bold text-slate-500">Theo báo giá</p>
                          )}
                          {hasContactItems && subtotal > 0 && (
                            <p className="text-xs text-amber-600">+ Sản phẩm liên hệ</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}

              <div className="mt-8 bg-brand-green/5 rounded-xl p-5 border border-brand-green/10">
                <h4 className="font-bold text-brand-green mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Cam kết từ Remak:
                </h4>
                <ul className="text-sm text-slate-700 space-y-3">
                  <li className="flex gap-3 items-start">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
                    Sản phẩm chính hãng, chất lượng cao cấp
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
                    Giao hàng nhanh chóng tận nơi
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
                    Hỗ trợ đổi trả nếu sản phẩm có lỗi từ nhà sản xuất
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
