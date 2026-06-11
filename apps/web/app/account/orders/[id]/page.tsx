"use client";

import { Package, ArrowLeft, MapPin, CreditCard, Truck, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.id as string;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 mb-2">
        <Link 
          href="/account/orders" 
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-brand-green transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại danh sách
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
            Chi tiết đơn hàng #{orderId}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Đặt lúc 14:30 - 05/06/2026
          </p>
        </div>
        <div>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 border border-blue-200 dark:border-blue-800 shadow-sm">
            Đang giao hàng
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Products */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <h2 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Package className="w-5 h-5 text-brand-green" />
                Sản phẩm đã đặt (3)
              </h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {/* Product 1 */}
              <div className="p-5 flex gap-4">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-center overflow-hidden">
                  <span className="text-xs text-slate-400">Ảnh SP</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2">Bông khoáng Rockwool Thái Lan tỷ trọng 60kg/m3</h3>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">Phân loại: Dạng cuộn 5m</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-medium text-slate-900 dark:text-white">850,000 ₫</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">x 10</span>
                  </div>
                </div>
              </div>
              
              {/* Product 2 */}
              <div className="p-5 flex gap-4">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-center overflow-hidden">
                  <span className="text-xs text-slate-400">Ảnh SP</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2">Gỗ tiêu âm đục lỗ soi rãnh Remak Linear</h3>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">Màu: Vân gỗ Sồi (Oak)</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-medium text-slate-900 dark:text-white">350,000 ₫</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">x 5</span>
                  </div>
                </div>
              </div>
              
              {/* Product 3 */}
              <div className="p-5 flex gap-4">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-center overflow-hidden">
                  <span className="text-xs text-slate-400">Ảnh SP</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2">Keo dán chuyên dụng Remak® SoundProof</h3>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">Phân loại: Thùng 15kg</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-medium text-slate-900 dark:text-white">1,100,000 ₫</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">x 2</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Info */}
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <h2 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-orange" />
                Thanh toán
              </h2>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Tạm tính:</span>
                <span className="font-medium text-slate-900 dark:text-white">12,450,000 ₫</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Phí vận chuyển:</span>
                <span className="font-medium text-slate-900 dark:text-white">Miễn phí</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Chiết khấu B2B:</span>
                <span className="font-medium text-brand-green">-0 ₫</span>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between">
                <span className="font-bold text-slate-900 dark:text-white">Tổng cộng:</span>
                <span className="font-bold text-xl text-brand-orange">12,450,000 ₫</span>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800">
                  Đã thanh toán (Chuyển khoản)
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Info */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <h2 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-500" />
                Thông tin giao hàng
              </h2>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div>
                <p className="text-slate-500 dark:text-slate-400 mb-1">Người nhận:</p>
                <p className="font-medium text-slate-900 dark:text-white">Nguyễn Văn A - 0987.654.321</p>
              </div>
              <div className="flex gap-2">
                <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                <p className="text-slate-700 dark:text-slate-300">
                  Công trình Tòa nhà Century Tower, Phường Time City, Quận Hai Bà Trưng, Hà Nội
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400 mb-1">Ghi chú:</p>
                <p className="text-slate-700 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-800/50 p-2 rounded border border-slate-100 dark:border-slate-700">
                  Giao trong giờ hành chính, gọi trước 30 phút. Xe tải nhỏ vào được.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
