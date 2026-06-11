"use client";

import { useState } from 'react';
import { Calculator as CalcIcon, ShoppingCart, Info, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ConstructionCalculator() {
  const [dimensions, setDimensions] = useState({ length: '', width: '', height: '' });
  const [roomType, setRoomType] = useState('karaoke');
  
  const length = parseFloat(dimensions.length) || 0;
  const width = parseFloat(dimensions.width) || 0;
  const height = parseFloat(dimensions.height) || 0;

  // Diện tích 4 bức tường + trần (bỏ qua sàn)
  const totalArea = ((length + width) * 2 * height) + (length * width);
  
  // Trừ hao hụt cửa đi, cửa sổ (ước tính 10%)
  const netArea = totalArea * 0.9;

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
      <div className="bg-slate-900 text-white p-6 md:p-8 flex items-center justify-between relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl md:text-3xl font-bold font-heading mb-2 flex items-center gap-3">
            <CalcIcon className="w-8 h-8 text-brand-green" />
            Công Cụ Bóc Tách Khối Lượng
          </h2>
          <p className="text-slate-300">Tính toán số lượng vật tư chính xác cho công trình của bạn chỉ trong 30 giây.</p>
        </div>
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-brand-green/20 rounded-full blur-3xl"></div>
      </div>

      <div className="p-6 md:p-8 grid md:grid-cols-2 gap-12">
        {/* Input Form */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">1. Loại Không Gian Mẫu</label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setRoomType('karaoke')}
                className={`py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all ${roomType === 'karaoke' ? 'border-brand-green bg-brand-green/10 text-brand-green' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}
              >
                Phòng Thu / Karaoke
              </button>
              <button 
                onClick={() => setRoomType('nhaxuong')}
                className={`py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all ${roomType === 'nhaxuong' ? 'border-brand-green bg-brand-green/10 text-brand-green' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}
              >
                Nhà xưởng (Mái tôn)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">2. Kích Thước (Đơn vị: mét)</label>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Chiều Dài (m)</label>
                <input 
                  type="number" 
                  value={dimensions.length}
                  onChange={e => setDimensions({...dimensions, length: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:border-brand-green transition-colors"
                  placeholder="Ví dụ: 5"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Chiều Rộng (m)</label>
                <input 
                  type="number" 
                  value={dimensions.width}
                  onChange={e => setDimensions({...dimensions, width: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:border-brand-green transition-colors"
                  placeholder="Ví dụ: 4"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Chiều Cao (m)</label>
                <input 
                  type="number" 
                  value={dimensions.height}
                  onChange={e => setDimensions({...dimensions, height: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:border-brand-green transition-colors"
                  placeholder="Ví dụ: 3"
                />
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3 text-blue-800 text-sm">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>Hệ thống tự động loại trừ 10% diện tích cho cửa đi và cửa sổ. Tổng diện tích thi công thực tế ước tính: <strong className="text-blue-900">{netArea > 0 ? netArea.toFixed(1) : 0} m²</strong></p>
          </div>
        </div>

        {/* Results */}
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-6 text-lg border-b border-slate-200 pb-3">Đề Xuất Vật Tư Dựa Trên Kích Thước</h3>
          
          {netArea > 0 ? (
            <div className="space-y-4">
              {roomType === 'karaoke' ? (
                <>
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">Bông khoáng Rockwool 50kg/m3</h4>
                      <p className="text-xs text-slate-500 mt-1">Lõi tiêu âm (Dạng tấm 0.6 x 1.2m)</p>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-xl text-brand-green">{Math.ceil(netArea / 0.72)} <span className="text-sm text-slate-500 font-medium">tấm</span></div>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">Cao su non giảm chấn 5mm</h4>
                      <p className="text-xs text-slate-500 mt-1">Lớp cản âm (Dạng cuộn 1.2 x 50m)</p>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-xl text-brand-green">{Math.ceil(netArea / 60)} <span className="text-sm text-slate-500 font-medium">cuộn</span></div>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">Gỗ tiêu âm đục lỗ Remak</h4>
                      <p className="text-xs text-slate-500 mt-1">Hoàn thiện bề mặt (Dạng tấm 1.2 x 2.4m)</p>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-xl text-brand-green">{Math.ceil(netArea / 2.88)} <span className="text-sm text-slate-500 font-medium">tấm</span></div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">Túi khí cách nhiệt Cát Tường</h4>
                      <p className="text-xs text-slate-500 mt-1">Dạng cuộn 1.55 x 40m</p>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-xl text-brand-green">{Math.ceil((length * width) / 62)} <span className="text-sm text-slate-500 font-medium">cuộn</span></div>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800">Băng keo nhôm cách nhiệt</h4>
                      <p className="text-xs text-slate-500 mt-1">Cuộn 50mm x 30m</p>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-xl text-brand-green">{Math.ceil((length * width) / 100)} <span className="text-sm text-slate-500 font-medium">cuộn</span></div>
                    </div>
                  </div>
                </>
              )}
              
              <div className="pt-4 mt-6 border-t border-slate-200">
                <Link href="/san-pham" className="w-full py-4 bg-brand-green hover:bg-brand-green-hover text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                  <ShoppingCart className="w-5 h-5" />
                  Chuyển sang trang Mua Sắm
                </Link>
              </div>
            </div>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-slate-400">
              <svg className="w-16 h-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
              <p>Vui lòng nhập kích thước để bắt đầu tính toán</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
