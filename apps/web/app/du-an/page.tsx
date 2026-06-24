import Link from 'next/link';
import { ChevronRight, MapPin, Building2, Search, ArrowRight } from 'lucide-react';

export const revalidate = 0;

const API = process.env.API_URL || 'http://localhost:4000/api';

const CATS = [
  { slug: 'cach-am',             label: 'Cách Âm',             emoji: '🔇', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { slug: 'cach-nhiet',          label: 'Cách Nhiệt',          emoji: '🌡️', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  { slug: 'tieu-am',             label: 'Tiêu Âm',             emoji: '🎵', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { slug: 'bao-on-lanh',         label: 'Bảo Ôn Lạnh',        emoji: '❄️', color: 'bg-sky-50 text-sky-700 border-sky-200' },
  { slug: 'chong-chay',          label: 'Chống Cháy',          emoji: '🔥', color: 'bg-red-50 text-red-700 border-red-200' },
  { slug: 'chong-tham',          label: 'Chống Thấm',          emoji: '💧', color: 'bg-teal-50 text-teal-700 border-teal-200' },
];

const CAT_MAP = Object.fromEntries(CATS.map(c => [c.slug, c]));

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const category = sp.category as string | undefined;
  const q = sp.q as string | undefined;
  const page = Math.max(1, parseInt((sp.page as string) || '1', 10));

  const qs = new URLSearchParams();
  if (category) qs.set('category', category);
  if (q) qs.set('q', q);
  qs.set('page', String(page));
  qs.set('limit', '12');

  let data: any = { data: [], meta: { total: 0, totalPages: 0, page: 1, limit: 12 } };
  try {
    const res = await fetch(`${API}/projects?${qs}`, { cache: 'no-store' });
    if (res.ok) data = await res.json();
  } catch {}

  const projects: any[] = data.data;
  const meta = data.meta;

  function catHref(slug?: string) {
    const p = new URLSearchParams();
    if (slug) p.set('category', slug);
    if (q) p.set('q', q);
    const s = p.toString();
    return `/du-an${s ? '?' + s : ''}`;
  }

  function pageHref(p: number) {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (q) params.set('q', q);
    if (p > 1) params.set('page', String(p));
    const s = params.toString();
    return `/du-an${s ? '?' + s : ''}`;
  }

  const activeCat = category ? CAT_MAP[category] : null;
  const pageTitle = activeCat ? activeCat.label : 'Tất cả dự án';

  return (
    <main className="min-h-screen bg-[#f8f7f4] dark:bg-[#020617]">

      {/* Hero Banner */}
      <div className="bg-brand-green text-white">
        <div className="container mx-auto px-4 max-w-7xl py-10 md:py-14">
          <nav className="flex items-center gap-1.5 text-sm text-white/60 mb-4">
            <Link href="/" className="hover:text-white transition-colors">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-medium">Dự án</span>
            {activeCat && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-white font-medium">{activeCat.label}</span>
              </>
            )}
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold mb-3 font-heading">Dự án đã thực hiện</h1>
          <p className="text-white/75 text-base max-w-xl mb-8">
            Remak Vietnam đã triển khai hàng trăm công trình cách âm, cách nhiệt, chống cháy trên toàn quốc.
          </p>
          <div className="flex flex-wrap gap-6">
            {[
              { num: '500+', label: 'Dự án hoàn thành' },
              { num: '15+',  label: 'Năm kinh nghiệm' },
              { num: '3',    label: 'Miền đất nước' },
              { num: '100%', label: 'Bảo hành cam kết' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-black text-white">{s.num}</div>
                <div className="text-xs text-white/60 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div className="bg-white dark:bg-[#0a0a0a] border-b border-slate-200 dark:border-white/5 sticky top-16 z-30 shadow-sm">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex gap-1 overflow-x-auto py-3 scrollbar-none">
            <Link href={catHref()}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                !category
                  ? 'bg-brand-green text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}>
              🏆 Tất cả
            </Link>
            {CATS.map(cat => (
              <Link key={cat.slug} href={catHref(cat.slug)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                  category === cat.slug
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}>
                {cat.emoji} {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        <div className="flex gap-6">

          {/* Sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            <form method="GET" action="/du-an" className="mb-4">
              {category && <input type="hidden" name="category" value={category} />}
              <div className="relative flex items-center">
                <input type="text" name="q" defaultValue={q} placeholder="Tìm dự án..."
                  className="w-full pl-3 pr-10 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm outline-none focus:border-brand-green" />
                <button type="submit" className="absolute right-2 text-slate-400 hover:text-brand-green transition-colors">
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="bg-white dark:bg-[#0f172a] rounded-xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="px-4 py-2.5 bg-brand-green text-white">
                <h3 className="font-bold text-sm uppercase tracking-wider">Danh mục</h3>
              </div>
              <nav className="py-1">
                <Link href={catHref()} className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${!category ? 'bg-emerald-50 dark:bg-emerald-500/10 text-brand-green font-bold border-l-2 border-l-brand-green' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brand-green'}`}>
                  <span>🏆</span> Tất cả dự án
                </Link>
                {CATS.map(cat => (
                  <Link key={cat.slug} href={catHref(cat.slug)} className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${category === cat.slug ? 'bg-emerald-50 dark:bg-emerald-500/10 text-brand-green font-bold border-l-2 border-l-brand-green' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brand-green'}`}>
                    <span>{cat.emoji}</span> {cat.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="mt-4 rounded-xl p-4 shadow-sm overflow-hidden relative" style={{background:'#0f3d2f'}}>
              <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full" style={{background:'rgba(255,255,255,0.06)'}} />
              <div className="absolute -right-2 bottom-0 w-12 h-12 rounded-full" style={{background:'rgba(255,255,255,0.06)'}} />
              <p className="font-bold text-sm mb-1 relative" style={{color:'#fff'}}>Muốn thi công?</p>
              <p className="text-xs mb-3 relative" style={{color:'rgba(255,255,255,0.75)'}}>Kỹ sư Remak tư vấn miễn phí</p>
              <Link href="/lien-he" className="relative block w-full text-xs font-bold text-center py-2.5 rounded-lg transition-colors hover:opacity-90" style={{background:'#fff', color:'#0f3d2f'}}>
                Liên hệ ngay →
              </Link>
            </div>
          </aside>

          {/* Main */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{pageTitle}</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
                  {meta.total > 0 ? `${meta.total} dự án` : 'Chưa có dự án nào'}
                </p>
              </div>
              {q && (
                <Link href={category ? `/du-an?category=${category}` : '/du-an'}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-full hover:bg-slate-200 transition-colors">
                  🔍 &ldquo;{q}&rdquo; <span className="ml-1 text-slate-400">✕</span>
                </Link>
              )}
            </div>

            {projects.length === 0 ? (
              <div className="text-center py-24 bg-white dark:bg-[#0f172a] border border-slate-100 dark:border-slate-800 rounded-2xl">
                <div className="text-6xl mb-4">🏗️</div>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Chưa có dự án nào.</p>
                <p className="text-slate-400 text-sm mt-1">Vui lòng quay lại sau.</p>
                <Link href="/du-an" className="mt-5 inline-block text-sm text-brand-green font-semibold hover:underline">
                  Xem tất cả →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {projects.map((proj: any) => {
                  const cat = proj.category ? CAT_MAP[proj.category] : null;
                  return (
                    <Link key={proj.id} href={`/du-an/${proj.slug}`}
                      className="group bg-white dark:bg-[#0f172a] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:-translate-y-0.5">
                      <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                        {proj.featuredImage ? (
                          <img src={proj.featuredImage} alt={proj.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-5xl text-slate-200">🏗️</div>
                        )}
                        {/* overlay on hover */}
                        <div className="absolute inset-0 bg-brand-green/0 group-hover:bg-brand-green/20 transition-all duration-300" />
                        {cat && (
                          <span className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${cat.color} shadow-sm`}>
                            {cat.emoji} {cat.label}
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <h2 className="font-bold text-slate-900 dark:text-white text-[15px] leading-snug line-clamp-2 group-hover:text-brand-green transition-colors mb-2">
                          {proj.title}
                        </h2>
                        {proj.excerpt && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{proj.excerpt}</p>
                        )}
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            {proj.clientName && (
                              <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <Building2 className="w-3 h-3 shrink-0 text-slate-400" /> {proj.clientName}
                              </p>
                            )}
                            {proj.location && (
                              <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <MapPin className="w-3 h-3 shrink-0 text-slate-400" /> {proj.location}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center group-hover:bg-brand-green transition-colors">
                            <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {meta.totalPages > 1 && (
              <div className="mt-10 flex justify-center items-center gap-1.5">
                {page > 1 && (
                  <Link href={pageHref(page - 1)} className="px-4 py-2 border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:border-brand-green hover:text-brand-green transition-colors">←</Link>
                )}
                {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === meta.totalPages || Math.abs(p - page) <= 2)
                  .reduce<(number | '...')[]>((acc, p, i, arr) => {
                    if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push('...');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) => p === '...' ? (
                    <span key={`e-${i}`} className="px-2 text-slate-400 text-sm">…</span>
                  ) : (
                    <Link key={p} href={pageHref(p as number)}
                      className={`px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${p === page ? 'bg-brand-green text-white border-brand-green' : 'bg-white dark:bg-[#0f172a] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-brand-green hover:text-brand-green'}`}>
                      {p}
                    </Link>
                  ))}
                {page < meta.totalPages && (
                  <Link href={pageHref(page + 1)} className="px-4 py-2 border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:border-brand-green hover:text-brand-green transition-colors">→</Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
