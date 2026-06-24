"use client";

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X, Send, Bot } from 'lucide-react';

type Msg = { role: 'ai' | 'user'; text: string };
type WaitFor = null | 'area' | 'roomtype';

const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, (c) => (c === 'đ' ? 'd' : 'D')).toLowerCase();

/** Parse "3x4x5", "3 x 4 x 5", "3*4*5" → {l,w,h} */
function parseDimensions(s: string): { l: number; w: number; h: number } | null {
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*[x×*xX]\s*(\d+(?:[.,]\d+)?)\s*[x×*xX]\s*(\d+(?:[.,]\d+)?)/);
  if (!m) return null;
  const [l, w, h] = [m[1], m[2], m[3]].map((v) => parseFloat(v.replace(',', '.')));
  if (!l || !w || !h) return null;
  return { l, w, h };
}

/** Parse "50", "50m2", "50 m2", "khoảng 50", "~50" → number */
function parseArea(s: string): number | null {
  const n = norm(s);
  // dimension string → skip, handled separately
  if (/\d\s*[x×*]\s*\d/.test(n)) return null;
  const m = n.match(/(?:khoang|~|khoảng)?\s*(\d+(?:[.,]\d+)?)\s*(?:m2|m²|met vuong|m vuong|mét vuông)?/);
  if (!m) return null;
  const v = parseFloat(m[1].replace(',', '.'));
  return v > 0 && v < 50000 ? v : null;
}

/** Minimal **bold** → <strong> renderer */
function renderText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith('**') && p.endsWith('**')
      ? <strong key={i}>{p.slice(2, -2)}</strong>
      : <span key={i}>{p}</span>
  );
}

export default function AIChatAssistant() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'ai', text: 'Chào bạn! Tôi là trợ lý AI Remak — chuyên tư vấn Cách âm & Cách nhiệt. Bạn cần tư vấn gì ạ?' },
  ]);
  const [input, setInput] = useState('');
  const [waitFor, setWaitFor] = useState<WaitFor>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-open assistant disabled to improve user experience as requested
  useEffect(() => {
    // Kept inactive to satisfy user requirements
  }, []);

  useEffect(() => {
    const h = () => setIsOpen(true);
    window.addEventListener('open-ai-chat', h);
    return () => window.removeEventListener('open-ai-chat', h);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs]);

  if (pathname?.startsWith('/admin')) return null;

  const push = (text: string) => setMsgs((p) => [...p, { role: 'ai', text }]);
  const pushHandoff = () =>
    setTimeout(() => push('👉 Nhấn nút **Zalo** bên dưới để chat trực tiếp với Kỹ sư Remak nhé!'), 800);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;
    setMsgs((p) => [...p, { role: 'user', text: raw }]);
    setInput('');

    setTimeout(async () => {
      const q = norm(raw);
      const has = (...words: string[]) => words.some((w) => q.includes(w));

      // ── 1. Đang chờ nhập diện tích / kích thước ──────────────────────────
      if (waitFor === 'area') {
        // Thử parse kích thước DxRxC trước
        const dim = parseDimensions(raw);
        if (dim) {
          const totalArea = (dim.l + dim.w) * 2 * dim.h + dim.l * dim.w;
          const netArea = +(totalArea * 0.9).toFixed(1);
          setWaitFor(null);
          await runEstimate(netArea, `${dim.l}×${dim.w}×${dim.h}m (tổng ${totalArea.toFixed(1)} m², sau trừ hao ${netArea} m²)`);
          return;
        }
        // Thử parse diện tích phẳng
        const area = parseArea(raw);
        if (area) {
          setWaitFor(null);
          await runEstimate(area, `${area} m²`);
          return;
        }
        push('Vui lòng nhập kích thước dạng **Dài × Rộng × Cao** (ví dụ: **5x4x3**) hoặc diện tích m² (ví dụ: **50**).');
        return;
      }

      // ── 2. Tính toán / bóc tách ──────────────────────────────────────────
      const dim = parseDimensions(raw);
      if (dim) {
        const totalArea = (dim.l + dim.w) * 2 * dim.h + dim.l * dim.w;
        const netArea = +(totalArea * 0.9).toFixed(1);
        await runEstimate(netArea, `${dim.l}×${dim.w}×${dim.h}m → tổng ${totalArea.toFixed(1)} m², sau trừ hao **${netArea} m²**`);
        return;
      }

      const area = parseArea(raw);
      if (area && has('tinh', 'boc tach', 'du toan', 'khoi luong', 'bao nhieu vat lieu', 'can bao nhieu')) {
        setWaitFor(null);
        await runEstimate(area, `${area} m²`);
        return;
      }

      if (has('tinh toan', 'cong cu', 'boc tach', 'khoi luong', 'du toan') || (area && has('m2', 'met vuong'))) {
        if (area) {
          await runEstimate(area, `${area} m²`);
        } else {
          setWaitFor('area');
          push('Bạn muốn tính vật liệu cho không gian nào? Nhập **Dài × Rộng × Cao** (m) hoặc tổng diện tích (m²). Ví dụ: **5x4x3** hoặc **50**');
        }
        return;
      }

      // ── 3. Chào hỏi ─────────────────────────────────────────────────────
      if (has('chao', 'hello', 'hi', 'xin chao') || raw.includes('你好')) {
        push('Xin chào! 👋 Remak chuyên cung cấp giải pháp **cách âm, cách nhiệt, bảo ôn** hàng đầu Việt Nam. Bạn đang quan tâm đến sản phẩm nào?');
        return;
      }

      // ── 4. Giá / báo giá ─────────────────────────────────────────────────
      if (has('gia', 'bao gia', 'bao nhieu', 'price', 'cost', 'quote') || raw.includes('报价') || raw.includes('多少钱')) {
        push('Giá sỉ rất cạnh tranh! Ví dụ: Bông khoáng từ **85.000đ/tấm**, Ống bảo ôn từ **45.000đ/m**. Để có báo giá chính xác theo sản phẩm và số lượng, chuyên viên Remak sẽ hỗ trợ ngay!');
        pushHandoff();
        return;
      }

      // ── 5. Cách âm ────────────────────────────────────────────────────────
      if (has('cach am', 'phong thu', 'karaoke', 'soundproof', 'tieu am')) {
        setWaitFor('area');
        push('Về **cách âm**, Remak có: Bông khoáng Rockwool, Gỗ tiêu âm đục lỗ và Cao su non. Bạn thi công diện tích bao nhiêu? Nhập **Dài × Rộng × Cao** (m) hoặc m² để tôi tính ngay nhé!');
        return;
      }

      // ── 6. Cách nhiệt / chống nóng ────────────────────────────────────────
      if (has('chong nong', 'cach nhiet', 'mai ton', 'xps', 'insulation', 'bao on')) {
        setWaitFor('area');
        push('Về **cách nhiệt/chống nóng**, Remak có Xốp XPS và Túi khí Cát Tường. Bạn đang làm **nhà xưởng** hay **nhà dân dụng**? Và diện tích khoảng bao nhiêu m²?');
        return;
      }

      // ── 7. Địa chỉ / mua hàng ────────────────────────────────────────────
      if (has('dia chi', 'address', 'o dau', 'mua hang', 'showroom')) {
        push('Remak có trụ sở tại **Hà Nội** và chi nhánh **TP.HCM**, giao hàng toàn quốc. Bạn đang ở khu vực nào để tôi hỗ trợ thêm?');
        return;
      }

      // ── 8. Fallback ───────────────────────────────────────────────────────
      push('Câu hỏi này hơi chuyên sâu! Để không làm mất thời gian của bạn, cho phép tôi kết nối bạn với Kỹ sư tư vấn Remak nhé.');
      pushHandoff();
    }, 600);
  };

  async function runEstimate(area: number, label: string) {
    push(`Đang tính toán cho **${label}**...`);
    try {
      const res = await fetch('/api/calculator/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ area }),
      });
      const data = await res.json();
      if (!res.ok || !data.results?.length) {
        push('Hệ thống chưa có công thức tính cho loại vật liệu này. Vui lòng liên hệ chuyên viên để được tư vấn!');
        pushHandoff();
        return;
      }
      const lines = data.results.map((r: any) => `• ${r.material_name}: **~${r.quantity} ${r.unit}**`).join('\n');
      push(`Ước tính vật liệu cho **${label}**:\n\n${lines}\n\n_(Số lượng ước tính, thực tế có thể thay đổi theo thiết kế)_`);
      setTimeout(() => push('Bạn muốn **thêm vào giỏ hàng** hoặc **yêu cầu báo giá chi tiết** không?'), 1000);
    } catch {
      push('Lỗi kết nối máy chủ. Vui lòng thử lại hoặc liên hệ Zalo để được hỗ trợ nhanh nhất!');
      pushHandoff();
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-4 md:right-6 w-11 h-11 md:w-14 md:h-14 bg-brand-green hover:bg-brand-green-hover text-white rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:scale-110 z-50 ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}
      >
        <MessageCircle className="w-5 h-5 md:w-6 md:h-6" />
      </button>

      <div className={`fixed bottom-6 right-4 md:right-6 w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transition-all duration-300 z-50 origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
        {/* Header */}
        <div className="bg-brand-green text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center relative">
              <Bot className="w-6 h-6" />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-brand-green rounded-full" />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full animate-ping" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Chuyên gia AI Remak</h3>
              <p className="text-xs text-white/70 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full" /> Đang trực tuyến
              </p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="p-4 h-72 overflow-y-auto bg-slate-50 flex flex-col gap-3 hide-scrollbar">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm shadow-sm whitespace-pre-line ${m.role === 'user' ? 'bg-brand-green text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'}`}>
                {renderText(m.text)}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Quick chips */}
        {msgs.length === 1 && (
          <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 flex flex-col gap-1.5 shrink-0">
            {['Báo giá Bông khoáng', 'Tính vật liệu 5x4x3', 'Chống nóng mái tôn'].map((opt) => (
              <button key={opt} onClick={() => setInput(opt)}
                className="text-xs font-medium text-brand-green bg-brand-green/10 px-3 py-2 rounded-full hover:bg-brand-green/20 transition-colors text-left w-full">
                {opt}
              </button>
            ))}
          </div>
        )}

        {/* Zalo handoff */}
        <div className="px-3 pb-2 bg-white shrink-0">
          <a href="https://zalo.me/746953828635673162" target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl transition-colors">
            <svg viewBox="0 0 48 48" className="w-4 h-4 fill-white"><path d="M24 4C13 4 4 12.1 4 22.2c0 5.8 3 11 7.7 14.4L10 44l7.8-3.4C19.8 41.5 21.9 42 24 42c11 0 20-8.1 20-18.2C44 13.1 35 4 24 4z"/></svg>
            Chat Zalo với Kỹ sư
          </a>
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2 items-center shrink-0">
          <input
            type="text" value={input} onChange={(e) => setInput(e.target.value)}
            placeholder={waitFor === 'area' ? 'Nhập kích thước (vd: 5x4x3) hoặc m²...' : 'Hỏi về vật liệu...'}
            className="flex-1 bg-slate-100 rounded-xl px-4 py-2 text-sm outline-none focus:bg-slate-200 transition-colors"
          />
          <button type="submit" disabled={!input.trim()}
            className="w-10 h-10 rounded-xl bg-brand-green text-white flex items-center justify-center disabled:opacity-40 transition-colors">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </>
  );
}
