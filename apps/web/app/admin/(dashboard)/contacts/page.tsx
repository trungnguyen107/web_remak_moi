'use client';

import { useState, useEffect, useCallback } from 'react';
import { Mail, Phone, MessageSquare, Clock, CheckCircle, X, Loader2, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { getContactMessages, updateContactStatusAction } from '../../../actions/admin';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  new:     { label: 'Mới',         color: 'bg-blue-100 text-blue-700 border-blue-200' },
  replied: { label: 'Đã phản hồi', color: 'bg-green-100 text-green-700 border-green-200' },
  closed:  { label: 'Đã đóng',     color: 'bg-slate-100 text-slate-500 border-slate-200' },
};

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  normal:  { label: 'Bình thường', color: 'text-slate-500' },
  high:    { label: 'Cao',         color: 'text-orange-500' },
  urgent:  { label: 'Khẩn',        color: 'text-red-500' },
};

interface Message {
  id: number; name: string; email: string; phone?: string;
  subject: string; message: string; status: string; priority: string;
  replyMessage?: string; createdAt: string; repliedAt?: string;
}

function ReplyModal({ msg, onClose, onDone }: { msg: Message; onClose: () => void; onDone: (id: number, status: string, reply?: string) => void }) {
  const [reply, setReply] = useState(msg.replyMessage || '');
  const [status, setStatus] = useState(msg.status);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    const res = await updateContactStatusAction(msg.id, status, reply || undefined);
    setLoading(false);
    if (res.success) onDone(msg.id, status, reply);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex justify-between items-start p-6 border-b">
          <div>
            <h2 className="font-bold text-slate-800">{msg.subject}</h2>
            <p className="text-sm text-slate-500 mt-0.5">{msg.name} · {msg.email}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5"/></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap max-h-40 overflow-y-auto">
            {msg.message}
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Nội dung phản hồi</label>
            <textarea value={reply} onChange={e => setReply(e.target.value)} rows={4}
              placeholder="Nhập nội dung phản hồi..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 resize-none"/>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Trạng thái</label>
            <select value={status} onChange={e => setStatus(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500">
              <option value="new">Mới</option>
              <option value="replied">Đã phản hồi</option>
              <option value="closed">Đóng</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50">Hủy</button>
          <button onClick={handleSave} disabled={loading}
            className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold disabled:opacity-70 flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <CheckCircle className="w-4 h-4"/>}
            {loading ? 'Đang lưu...' : 'Lưu & cập nhật'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ContactsPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected, setSelected] = useState<Message | null>(null);

  const load = useCallback(async (page = 1, status = filterStatus) => {
    setLoading(true);
    const res = await getContactMessages(page, status !== 'all' ? status : undefined);
    if (res.success) { setMessages(res.messages); setMeta(res.meta); }
    setLoading(false);
  }, [filterStatus]);

  useEffect(() => { load(1); }, [load]);

  const handleStatusChange = (newStatus: string) => {
    setFilterStatus(newStatus);
    load(1, newStatus);
  };

  const handleDone = (id: number, status: string, reply?: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, status, replyMessage: reply ?? m.replyMessage } : m));
    setSelected(null);
  };

  return (
    <div>
      {selected && <ReplyModal msg={selected} onClose={() => setSelected(null)} onDone={handleDone}/>}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Tin nhắn Liên hệ</h1>
          <p className="text-sm text-slate-500 mt-1">{meta.total} tin nhắn từ khách hàng</p>
        </div>
        <div className="flex gap-2">
          {['all', 'new', 'replied', 'closed'].map(s => (
            <button key={s} onClick={() => handleStatusChange(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${filterStatus === s ? 'bg-green-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {s === 'all' ? 'Tất cả' : STATUS_CONFIG[s]?.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500 tracking-wider">
                <th className="p-4 font-semibold">Người gửi</th>
                <th className="p-4 font-semibold">Chủ đề</th>
                <th className="p-4 font-semibold text-center">Ưu tiên</th>
                <th className="p-4 font-semibold text-center">Trạng thái</th>
                <th className="p-4 font-semibold text-right">Ngày gửi</th>
                <th className="p-4 font-semibold text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr><td colSpan={6} className="p-10 text-center text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2"/>Đang tải...
                </td></tr>
              )}
              {!loading && messages.map(m => {
                const sc = STATUS_CONFIG[m.status] ?? STATUS_CONFIG.new;
                const pc = PRIORITY_CONFIG[m.priority] ?? PRIORITY_CONFIG.normal;
                return (
                  <tr key={m.id} className={`hover:bg-slate-50 transition-colors ${m.status === 'new' ? 'font-medium' : ''}`}>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800 flex items-center gap-1">
                        {m.status === 'new' && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"/>}
                        {m.name}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1"><Mail className="w-3 h-3"/>{m.email}</span>
                        {m.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3"/>{m.phone}</span>}
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-slate-800 font-medium line-clamp-1">{m.subject}</p>
                      <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{m.message}</p>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`text-xs font-semibold ${pc.color} flex items-center justify-center gap-1`}>
                        {m.priority === 'urgent' && <AlertCircle className="w-3 h-3"/>}
                        {pc.label}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${sc.color}`}>{sc.label}</span>
                    </td>
                    <td className="p-4 text-right text-xs text-slate-400">
                      <div className="flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3"/>
                        {new Date(m.createdAt).toLocaleDateString('vi-VN')}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button onClick={() => setSelected(m)}
                        className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition-colors" title="Xem & phản hồi">
                        <MessageSquare className="w-4 h-4"/>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!loading && messages.length === 0 && (
                <tr><td colSpan={6} className="p-10 text-center text-slate-400">Không có tin nhắn nào.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {meta.totalPages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <span className="text-xs text-slate-500">Trang {meta.page}/{meta.totalPages}</span>
            <div className="flex gap-1">
              <button onClick={() => load(meta.page - 1)} disabled={meta.page <= 1 || loading}
                className="p-2 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40">
                <ChevronLeft className="w-4 h-4"/>
              </button>
              <button onClick={() => load(meta.page + 1)} disabled={meta.page >= meta.totalPages || loading}
                className="p-2 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40">
                <ChevronRight className="w-4 h-4"/>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
