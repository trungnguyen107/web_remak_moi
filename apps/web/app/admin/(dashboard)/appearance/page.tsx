"use client";

import { useState, useEffect } from "react";
import { 
  Save, AlertCircle, CheckCircle2, Loader2, Layout, LayoutTemplate, Plus,
  ArrowUp, ArrowDown, Trash2, Monitor, Tablet, Smartphone, Eye, EyeOff,
  Sliders, SlidersHorizontal, ChevronRight, ChevronLeft, Globe, Settings, Menu
} from "lucide-react";
import RichTextEditor from '../../../components/admin/RichTextEditor';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getToken() {
  const res = await fetch('/api/admin-token');
  if (!res.ok) return '';
  return (await res.json()).token ?? '';
}

export default function AppearancePage() {
  const [expandedSection, setExpandedSection] = useState<string | null>('general');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({
    site_name: '', site_logo: '', header_phone: '', footer_text: '',
    home_product_title: 'Sản phẩm nổi bật', home_product_align: 'center',
    home_news_title: 'Tin tức & Bài viết', home_news_align: 'left',
    home_contact_title: 'Liên hệ với chúng tôi', home_contact_align: 'center',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

  const defaultMenu = [
    { id: 1, label: 'Trang chủ', url: '/' },
    { id: 2, label: 'Sản phẩm', url: '/san-pham' },
    { id: 3, label: 'Giải pháp', url: '/giai-phap' },
    { id: 4, label: 'Dự án', url: '/du-an' },
    { id: 5, label: 'Tin tức', url: '/tin-tuc' },
    { id: 6, label: 'Liên hệ', url: '/lien-he' }
  ];
  const [menuItems, setMenuItems] = useState<any[]>(defaultMenu);
  const [draggedItem, setDraggedItem] = useState<number | null>(null);

  const defaultSolutionCats = [
    { id: 1, label: 'Cách Âm', slug: 'cach-am', emoji: '🔇' },
    { id: 2, label: 'Cách Nhiệt', slug: 'cach-nhiet', emoji: '🌡️' },
    { id: 3, label: 'Tiêu Âm', slug: 'tieu-am', emoji: '🎵' },
    { id: 4, label: 'Bảo Ôn Lạnh', slug: 'bao-on-lanh', emoji: '❄️' },
    { id: 5, label: 'Chống Cháy', slug: 'chong-chay', emoji: '🔥' },
  ];
  const [solutionCats, setSolutionCats] = useState<any[]>(defaultSolutionCats);
  const [draggedCat, setDraggedCat] = useState<number | null>(null);

  const handleDragStart = (index: number) => setDraggedItem(index);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (index: number) => {
    if (draggedItem === null || draggedItem === index) return;
    const newItems = [...menuItems];
    const item = newItems.splice(draggedItem, 1)[0];
    newItems.splice(index, 0, item);
    setMenuItems(newItems);
    setDraggedItem(null);
  };

  useEffect(() => {
    fetch(`${API_BASE}/settings`)
      .then(res => res.json())
      .then(data => {
        setSettings(prev => ({ ...prev, ...data }));
        if (data.solution_cats) {
          try {
            const saved = JSON.parse(data.solution_cats);
            if (Array.isArray(saved) && saved.length > 0) setSolutionCats(saved);
          } catch {}
        }
        if (data.header_menu) {
          try {
            const saved = JSON.parse(data.header_menu);
            if (Array.isArray(saved) && saved.length > 0) {
              // Merge: keep saved order, append any default items whose URL isn't in saved
              const savedUrls = new Set(saved.map((i: any) => i.url));
              const fullDefaults = [
                { id: 1, label: 'Trang chủ', url: '/' },
                { id: 2, label: 'Sản phẩm', url: '/san-pham' },
                { id: 3, label: 'Giải pháp', url: '/giai-phap' },
                { id: 4, label: 'Dự án', url: '/du-an' },
                { id: 5, label: 'Tin tức', url: '/tin-tuc' },
                { id: 6, label: 'Liên hệ', url: '/lien-he' },
              ];
              const missing = fullDefaults.filter(d => !savedUrls.has(d.url));
              setMenuItems([...saved, ...missing]);
            }
          } catch {}
        }
        setLoading(false)
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const token = await getToken();
      const payload = { ...settings, header_menu: JSON.stringify(menuItems), solution_cats: JSON.stringify(solutionCats) };
      const res = await fetch(`${API_BASE}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Lỗi lưu cấu hình');
      setMsg({ type: 'success', text: 'Đã lưu cấu hình thành công!' });
      
      // Reload the preview iframe to reflect new changes
      const iframe = document.getElementById('preview-iframe') as HTMLIFrameElement;
      if (iframe) {
        // Append a timestamp to force reload without cache
        const currentSrc = iframe.src.split('?')[0];
        iframe.src = `${currentSrc}?t=${new Date().getTime()}`;
      }

      setTimeout(() => setMsg(null), 3000);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (k: string, v: string) => setSettings(s => ({ ...s, [k]: v }));

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  if (loading) return <div className="p-10 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-400"/></div>;

  return (
    <div className="relative h-[calc(100vh-120px)] min-h-[500px] overflow-hidden -m-4">
      {/* Floating expand sidebar button when collapsed */}
      {sidebarCollapsed && (
        <button 
          onClick={() => setSidebarCollapsed(false)}
          className="absolute bottom-4 left-4 z-50 bg-slate-900 text-white hover:bg-slate-800 p-3 rounded-full shadow-lg border border-slate-700 transition-all flex items-center justify-center cursor-pointer"
          title="Mở bảng tùy chỉnh"
        >
          <Sliders className="w-5 h-5 animate-pulse" />
        </button>
      )}

      {/* Main split container */}
      <div className="flex h-full w-full overflow-hidden">
        
        {/* Left column: WooCommerce/WordPress style Customizer Sidebar */}
        <aside 
          className={`bg-slate-50 border-r border-slate-200 flex flex-col h-full z-40 relative transition-all duration-300 ${
            sidebarCollapsed ? 'w-0 overflow-hidden border-r-0' : 'w-[400px] shrink-0'
          }`}
        >
          {/* Customizer Sidebar Header */}
          <div className="p-4 bg-slate-900 text-white border-b border-slate-800 flex flex-col justify-between shrink-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Bạn đang tùy chỉnh</span>
              </div>
              <button 
                onClick={() => handleSave()}
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Lưu & Đăng
              </button>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white truncate leading-snug">{settings.site_name || 'Remak B2B'}</h2>
              <span className="text-[11px] text-slate-400 hover:underline cursor-pointer block truncate font-mono">remakb2b.com</span>
            </div>
          </div>

          {/* Alert Message */}
          {msg && (
            <div className={`p-3 text-xs font-medium border-b flex items-center gap-2 shrink-0 ${
              msg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
            }`}>
              {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span className="flex-1 truncate">{msg.text}</span>
            </div>
          )}

          {/* Accordion list of sections */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-200">

            {/* Section 0: Homepage Live Builder */}
            <div className="bg-white p-4 space-y-2">
              <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wide">Chỉnh sửa nội dung trực quan</p>
              <a
                href="/?edit=true"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between w-full bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold px-4 py-2.5 rounded-lg transition-colors shadow-sm"
              >
                <span className="flex items-center gap-2">
                  <LayoutTemplate className="w-4 h-4" />
                  Mở Live Builder – Trang chủ
                </span>
                <ChevronRight className="w-4 h-4" />
              </a>
              <p className="text-[10px] text-slate-400 italic">Mở tab mới, kéo-thả khối nội dung trực tiếp trên trang chủ</p>
            </div>

            {/* Section 1: General & Logo */}
            <div className="bg-white">
              <button 
                onClick={() => toggleSection('general')}
                className="w-full px-4 py-3.5 text-left font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2"><Settings className="w-4 h-4 text-slate-400" /> Thông tin chung & Logo</span>
                <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${expandedSection === 'general' ? 'rotate-90' : ''}`} />
              </button>
              
              {expandedSection === 'general' && (
                <div className="p-4 bg-slate-50/50 space-y-4 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Tên Website</label>
                    <input 
                      type="text" 
                      value={settings.site_name} 
                      onChange={e => handleChange('site_name', e.target.value)} 
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Đường dẫn Logo</label>
                    <input 
                      type="text" 
                      value={settings.site_logo} 
                      onChange={e => handleChange('site_logo', e.target.value)} 
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white transition-all font-mono"
                      placeholder="https://..." 
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Header */}
            <div className="bg-white">
              <button 
                onClick={() => toggleSection('header')}
                className="w-full px-4 py-3.5 text-left font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2"><Layout className="w-4 h-4 text-slate-400" /> Cấu hình Header</span>
                <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${expandedSection === 'header' ? 'rotate-90' : ''}`} />
              </button>
              
              {expandedSection === 'header' && (
                <div className="p-4 bg-slate-50/50 space-y-4 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Hotline / Số điện thoại</label>
                    <input 
                      type="text" 
                      value={settings.header_phone} 
                      onChange={e => handleChange('header_phone', e.target.value)} 
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Mô tả trên Header (Top bar)</label>
                    <div className="bg-white rounded border border-slate-300 overflow-hidden">
                      <RichTextEditor 
                        value={settings.header_text || ''} 
                        onChange={v => handleChange('header_text', v)} 
                        placeholder="Nhập thông tin hiển thị trên cùng của Header..." 
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Menu */}
            <div className="bg-white">
              <button 
                onClick={() => toggleSection('menu')}
                className="w-full px-4 py-3.5 text-left font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2"><Menu className="w-4 h-4 text-slate-400" /> Menu chính (Main Menu)</span>
                <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${expandedSection === 'menu' ? 'rotate-90' : ''}`} />
              </button>
              
              {expandedSection === 'menu' && (
                <div className="p-4 bg-slate-50/50 space-y-3 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[11px] text-slate-500 italic">Kéo thả khối menu để sắp xếp</span>
                    <button 
                      type="button" 
                      onClick={() => setMenuItems([...menuItems, { id: Date.now(), label: '', url: '' }])} 
                      className="text-[11px] bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded flex items-center gap-0.5 font-bold transition-colors shadow-sm"
                    >
                      <Plus className="w-3 h-3" /> Thêm Menu
                    </button>
                  </div>
                  
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {menuItems.map((item, index) => (
                      <div 
                        key={item.id} 
                        draggable 
                        onDragStart={() => handleDragStart(index)}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(index)}
                        className="flex gap-2 items-center bg-white p-2 rounded border border-slate-200 shadow-sm cursor-grab active:cursor-grabbing hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex flex-col gap-0.5">
                          <button 
                            type="button" 
                            disabled={index === 0} 
                            onClick={() => {
                              const newItems = [...menuItems];
                              [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
                              setMenuItems(newItems);
                            }} 
                            className="text-slate-400 hover:text-slate-700 disabled:opacity-30 p-0.5"
                          >
                            <ArrowUp className="w-3 h-3"/>
                          </button>
                          <button 
                            type="button" 
                            disabled={index === menuItems.length - 1} 
                            onClick={() => {
                              const newItems = [...menuItems];
                              [newItems[index + 1], newItems[index]] = [newItems[index], newItems[index + 1]];
                              setMenuItems(newItems);
                            }} 
                            className="text-slate-400 hover:text-slate-700 disabled:opacity-30 p-0.5"
                          >
                            <ArrowDown className="w-3 h-3"/>
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 flex-1 min-w-0">
                          <input 
                            type="text" 
                            placeholder="Tên" 
                            value={item.label} 
                            onChange={e => {
                              const newItems = [...menuItems]; 
                              newItems[index].label = e.target.value; 
                              setMenuItems(newItems);
                            }} 
                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded outline-none focus:border-emerald-500 cursor-text" 
                          />
                          <input 
                            type="text" 
                            placeholder="Link" 
                            value={item.url} 
                            onChange={e => {
                              const newItems = [...menuItems]; 
                              newItems[index].url = e.target.value; 
                              setMenuItems(newItems);
                            }} 
                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded outline-none focus:border-emerald-500 font-mono cursor-text" 
                          />
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setMenuItems(menuItems.filter((_, i) => i !== index))} 
                          className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Section 3b: Solution Categories (san-pham pill strip) */}
            <div className="bg-white">
              <button
                onClick={() => toggleSection('solution_cats')}
                className="w-full px-4 py-3.5 text-left font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2"><SlidersHorizontal className="w-4 h-4 text-slate-400" /> Danh mục sản phẩm (Pill Strip)</span>
                <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${expandedSection === 'solution_cats' ? 'rotate-90' : ''}`} />
              </button>
              {expandedSection === 'solution_cats' && (
                <div className="p-4 bg-slate-50/50 space-y-3 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[11px] text-slate-500 italic">Hiển thị trên trang /san-pham</span>
                    <button
                      type="button"
                      onClick={() => setSolutionCats([...solutionCats, { id: Date.now(), label: '', slug: '', emoji: '📦' }])}
                      className="text-[11px] bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded flex items-center gap-0.5 font-bold transition-colors shadow-sm"
                    >
                      <Plus className="w-3 h-3" /> Thêm
                    </button>
                  </div>
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {solutionCats.map((cat, index) => (
                      <div
                        key={cat.id}
                        draggable
                        onDragStart={() => setDraggedCat(index)}
                        onDragOver={e => e.preventDefault()}
                        onDrop={() => {
                          if (draggedCat === null || draggedCat === index) return;
                          const next = [...solutionCats];
                          const item = next.splice(draggedCat, 1)[0];
                          next.splice(index, 0, item);
                          setSolutionCats(next);
                          setDraggedCat(null);
                        }}
                        className="flex gap-2 items-center bg-white p-2 rounded border border-slate-200 shadow-sm cursor-grab active:cursor-grabbing hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex flex-col gap-0.5">
                          <button type="button" disabled={index === 0} onClick={() => { const n=[...solutionCats];[n[index-1],n[index]]=[n[index],n[index-1]];setSolutionCats(n); }} className="text-slate-400 hover:text-slate-700 disabled:opacity-30 p-0.5"><ArrowUp className="w-3 h-3"/></button>
                          <button type="button" disabled={index===solutionCats.length-1} onClick={() => { const n=[...solutionCats];[n[index+1],n[index]]=[n[index],n[index+1]];setSolutionCats(n); }} className="text-slate-400 hover:text-slate-700 disabled:opacity-30 p-0.5"><ArrowDown className="w-3 h-3"/></button>
                        </div>
                        <input type="text" placeholder="Emoji" value={cat.emoji} onChange={e => { const n=[...solutionCats];n[index].emoji=e.target.value;setSolutionCats(n); }} className="w-12 px-2 py-1 text-sm border border-slate-300 rounded outline-none focus:border-emerald-500 text-center" />
                        <input type="text" placeholder="Tên danh mục" value={cat.label} onChange={e => { const n=[...solutionCats];n[index].label=e.target.value;setSolutionCats(n); }} className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded outline-none focus:border-emerald-500" />
                        <input type="text" placeholder="slug" value={cat.slug} onChange={e => { const n=[...solutionCats];n[index].slug=e.target.value;setSolutionCats(n); }} className="w-28 px-2 py-1 text-xs border border-slate-300 rounded outline-none focus:border-emerald-500 font-mono" />
                        <button type="button" onClick={() => setSolutionCats(solutionCats.filter((_,i)=>i!==index))} className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors shrink-0"><Trash2 className="w-3.5 h-3.5"/></button>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 italic">Slug phải khớp với slug danh mục sản phẩm trong DB</p>
                </div>
              )}
            </div>

            {/* Section 4: Footer */}
            <div className="bg-white">
              <button 
                onClick={() => toggleSection('footer')}
                className="w-full px-4 py-3.5 text-left font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2"><Layout className="w-4 h-4 text-slate-400" /> Cấu hình Footer</span>
                <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${expandedSection === 'footer' ? 'rotate-90' : ''}`} />
              </button>
              
              {expandedSection === 'footer' && (
                <div className="p-4 bg-slate-50/50 space-y-4 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Bản quyền Footer (Copyright)</label>
                    <div className="bg-white rounded border border-slate-300 overflow-hidden">
                      <RichTextEditor 
                        value={settings.footer_text || ''} 
                        onChange={v => handleChange('footer_text', v)} 
                        placeholder="Nhập thông tin footer (hỗ trợ HTML)..." 
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 5: Homepage Sections */}
            <div className="bg-white">
              <button 
                onClick={() => toggleSection('home')}
                className="w-full px-4 py-3.5 text-left font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2"><LayoutTemplate className="w-4 h-4 text-slate-400" /> Bố cục Trang chủ</span>
                <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${expandedSection === 'home' ? 'rotate-90' : ''}`} />
              </button>
              
              {expandedSection === 'home' && (
                <div className="p-4 bg-slate-50/50 space-y-5 border-t border-slate-100 max-h-[300px] overflow-y-auto">
                  {/* Section Product */}
                  <div className="border-b border-slate-200 pb-4">
                    <h4 className="text-xs font-bold text-slate-800 uppercase mb-2">Mục Sản Phẩm</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Tiêu đề</label>
                        <input 
                          type="text" 
                          value={settings.home_product_title} 
                          onChange={e => handleChange('home_product_title', e.target.value)} 
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white" 
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Căn lề</label>
                        <select 
                          value={settings.home_product_align} 
                          onChange={e => handleChange('home_product_align', e.target.value)} 
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded outline-none bg-white"
                        >
                          <option value="left">Trái (Left)</option>
                          <option value="center">Giữa (Center)</option>
                          <option value="right">Phải (Right)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section News */}
                  <div className="border-b border-slate-200 pb-4">
                    <h4 className="text-xs font-bold text-slate-800 uppercase mb-2">Mục Tin Tức</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Tiêu đề</label>
                        <input 
                          type="text" 
                          value={settings.home_news_title} 
                          onChange={e => handleChange('home_news_title', e.target.value)} 
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white" 
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Căn lề</label>
                        <select 
                          value={settings.home_news_align} 
                          onChange={e => handleChange('home_news_align', e.target.value)} 
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded outline-none bg-white"
                        >
                          <option value="left">Trái</option>
                          <option value="center">Giữa</option>
                          <option value="right">Phải</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section Contact */}
                  <div className="pb-1">
                    <h4 className="text-xs font-bold text-slate-800 uppercase mb-2">Mục Liên Hệ</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Tiêu đề</label>
                        <input 
                          type="text" 
                          value={settings.home_contact_title} 
                          onChange={e => handleChange('home_contact_title', e.target.value)} 
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white" 
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Căn lề</label>
                        <select 
                          value={settings.home_contact_align} 
                          onChange={e => handleChange('home_contact_align', e.target.value)} 
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded outline-none bg-white"
                        >
                          <option value="left">Trái</option>
                          <option value="center">Giữa</option>
                          <option value="right">Phải</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Customizer Sidebar Footer - Device Selector */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0">
            <button 
              onClick={() => setSidebarCollapsed(true)}
              className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1 transition-colors bg-transparent border-0 cursor-pointer"
              title="Ẩn tùy chọn"
            >
              <EyeOff className="w-4 h-4" />
              <span>Ẩn tùy chọn</span>
            </button>

            <div className="flex items-center gap-1 bg-slate-800 rounded p-0.5">
              <button 
                onClick={() => setPreviewDevice('desktop')}
                className={`p-1.5 rounded transition-all cursor-pointer ${
                  previewDevice === 'desktop' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Chế độ Desktop"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setPreviewDevice('tablet')}
                className={`p-1.5 rounded transition-all cursor-pointer ${
                  previewDevice === 'tablet' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Chế độ Máy tính bảng"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setPreviewDevice('mobile')}
                className={`p-1.5 rounded transition-all cursor-pointer ${
                  previewDevice === 'mobile' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Chế độ Điện thoại di động"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Right column: Live Preview Panel */}
        <main className="flex-1 bg-slate-200 flex flex-col items-center justify-center relative p-6 overflow-hidden h-full">
          
          {/* Iframe container wrapper representing selected device view */}
          <div 
            className="w-full h-full flex items-center justify-center transition-all duration-300"
          >
            <div 
              className={`bg-white transition-all duration-300 relative ${
                previewDevice === 'desktop' 
                  ? 'w-full h-full rounded-none shadow-none border-0' 
                  : previewDevice === 'tablet'
                    ? 'w-[768px] h-[calc(100vh-200px)] rounded-2xl shadow-2xl border-[12px] border-slate-900'
                    : 'w-[375px] h-[calc(100vh-200px)] rounded-[32px] shadow-2xl border-[14px] border-slate-900 border-t-[36px] border-b-[36px]'
              }`}
            >
              {/* Home/Camera bar visual indicator for phone mockup */}
              {previewDevice === 'mobile' && (
                <>
                  <div className="absolute top-[-24px] left-1/2 transform -translate-x-1/2 w-28 h-4 bg-slate-900 rounded-full z-20 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-800 mr-2"></span>
                    <span className="w-10 h-1 bg-slate-800 rounded-full"></span>
                  </div>
                  <div className="absolute bottom-[-24px] left-1/2 transform -translate-x-1/2 w-20 h-1 bg-slate-800 rounded-full z-20"></div>
                </>
              )}

              <iframe 
                id="preview-iframe"
                src="/"
                className="w-full h-full bg-white rounded-sm overflow-auto"
                title="Live Preview"
              />
            </div>
          </div>
        </main>

      </div>
    </div>
  );
}
