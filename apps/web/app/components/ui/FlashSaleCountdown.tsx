"use client";

import { useEffect, useState } from 'react';
import { Clock, Zap } from 'lucide-react';

export default function FlashSaleCountdown({ endTime }: { endTime: string }) {
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const difference = +new Date(endTime) - +new Date();
      if (difference <= 0) {
        clearInterval(timer);
        setTimeLeft(null);
        window.location.reload();
      } else {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft({ hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  if (!timeLeft) return null;

  return (
    <div className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 rounded-2xl p-4 md:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 shadow-md border border-red-500/20">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center animate-bounce">
          <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300" />
        </div>
        <div>
          <h3 className="font-extrabold text-base md:text-lg tracking-tight uppercase flex items-center gap-1.5">
            Mở bán Flash Sale giới hạn!
          </h3>
          <p className="text-white/80 text-xs font-semibold">Ưu đãi giảm giá đặc biệt sẽ kết thúc sớm.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-white/95 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0"><Clock className="w-4 h-4" /> KẾT THÚC SAU:</span>
        <div className="flex gap-1.5">
          {[
            { value: timeLeft.hours, label: 'giờ' },
            { value: timeLeft.minutes, label: 'phút' },
            { value: timeLeft.seconds, label: 'giây' }
          ].map((unit, idx) => (
            <div key={idx} className="flex gap-1 items-center bg-black/30 px-2.5 py-1.5 rounded-lg border border-white/10 font-mono text-center">
              <span className="font-black text-sm md:text-base leading-none">{String(unit.value).padStart(2, '0')}</span>
              <span className="text-[10px] text-white/75 font-semibold uppercase">{unit.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
