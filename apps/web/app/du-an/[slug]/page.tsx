import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, MapPin, Building2, Calendar, Eye, ArrowLeft, Phone } from 'lucide-react';

export const revalidate = 0;

const API = process.env.API_URL || 'http://localhost:4000/api';

const CAT_MAP: Record<string, { label: string; emoji: string; color: string }> = {
  'cach-am':             { label: 'Cách Âm',      emoji: '🔇', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  'cach-nhiet':          { label: 'Cách Nhiệt',   emoji: '🌡️', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  'tieu-am':             { label: 'Tiêu Âm',      emoji: '🎵', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  'bao-on-lanh':         { label: 'Bảo Ôn Lạnh', emoji: '❄️', color: 'bg-sky-50 text-sky-700 border-sky-200' },
  'chong-chay':          { label: 'Chống Cháy',   emoji: '🔥', color: 'bg-red-50 text-red-700 border-red-200' },
  'chong-tham':          { label: 'Chống Thấm',   emoji: '💧', color: 'bg-teal-50 text-teal-700 border-teal-200' },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const res = await fetch(`${API}/projects/${slug}`, { cache: 'no-store' });
    if (!res.ok) return {};
    const proj = await res.json();
    return {
      title: `${proj.title} | Dự án Remak Vietnam`,
      description: proj.excerpt || `Dự án ${proj.title} của Remak Vietnam`,
      openGraph: proj.featuredImage ? { images: [{ url: proj.featuredImage }] } : undefined,
    };
  } catch {
    return {};
  }
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let proj: any = null;
  try {
    const res = await fetch(`${API}/projects/${slug}`, { cache: 'no-store' });
    if (!res.ok) notFound();
    proj = await res.json();
  } catch {
    notFound();
  }

  let related: any[] = [];
  if (proj.category) {
    try {
      const res = await fetch(`${API}/projects?category=${proj.category}&limit=4`, { cache: 'no-store' });
      if (res.ok) {
        const d = await res.json();
        related = (d.data || []).filter((p: any) => p.id !== proj.id).slice(0, 3);
      }
    } catch {}
  }

  const images: string[] = Array.isArray(proj.images) ? proj.images : [];
  const cat = proj.category ? CAT_MAP[proj.category] : null;

  return (
    <main className="min-h-screen bg-white dark:bg-[#020617]">

      {/* Full-bleed Hero */}
      <div className="relative w-full h-[50vh] md:h-[60vh] bg-slate-900 overflow-hidden">
        {proj.featuredImage ? (
          <img src={proj.featuredImage} alt={proj.title} className="w-full h-full object-cover opacity-80" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-brand-green to-brand-green-hover flex items-center justify-center">
            <span className="text-8xl opacity-20">🏗️</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

        {/* Back button */}
        <div className="absolute top-6 left-0 w-full px-4 md:px-8">
          <Link href="/du-an" className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium transition-colors bg-black/20 hover:bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <ArrowLeft className="w-3.5 h-3.5" /> Tất cả dự án
          </Link>
        </div>

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 w-full px-4 md:px-8 pb-8 md:pb-12">
          <div className="container mx-auto max-w-5xl">
            <nav className="flex items-center gap-1.5 text-xs text-white/50 mb-3">
              <Link href="/" className="hover:text-white transition-colors">Trang chủ</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href="/du-an" className="hover:text-white transition-colors">Dự án</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white/80 line-clamp-1 max-w-[200px]">{proj.title}</span>
            </nav>
            {cat && (
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border mb-3 ${cat.color}`}>
                {cat.emoji} {cat.label}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight max-w-3xl font-heading">
              {proj.title}
            </h1>
            {proj.excerpt && (
              <p className="mt-3 text-white/70 text-sm md:text-base max-w-2xl line-clamp-2">{proj.excerpt}</p>
            )}
            {/* Quick meta pills */}
            <div className="mt-4 flex flex-wrap gap-3">
              {proj.clientName && (
                <span className="inline-flex items-center gap-1.5 text-xs text-white/80 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
                  <Building2 className="w-3.5 h-3.5" /> {proj.clientName}
                </span>
              )}
              {proj.location && (
                <span className="inline-flex items-center gap-1.5 text-xs text-white/80 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
                  <MapPin className="w-3.5 h-3.5" /> {proj.location}
                </span>
              )}
              {proj.completedAt && (
                <span className="inline-flex items-center gap-1.5 text-xs text-white/80 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
                  <Calendar className="w-3.5 h-3.5" /> {new Date(proj.completedAt).toLocaleDateString('vi-VN', { year: 'numeric', month: 'long' })}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 max-w-5xl py-10">
        <div className="flex flex-col lg:flex-row gap-10">

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {proj.content ? (
              <div
                className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-headings:font-heading prose-a:text-brand-green prose-img:rounded-2xl prose-li:marker:text-brand-green prose-strong:text-slate-900 dark:prose-strong:text-white text-[15px] leading-relaxed"
                dangerouslySetInnerHTML={{ __html: proj.content }}
              />
            ) : proj.excerpt ? (
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed border-l-4 border-brand-green pl-4">
                {proj.excerpt}
              </p>
            ) : null}

            {/* Image gallery */}
            {images.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
                  <span className="w-1 h-5 bg-brand-green rounded-full inline-block" />
                  Hình ảnh dự án
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {images.map((img: string, i: number) => (
                    <div key={i} className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 group cursor-pointer">
                      <img src={img} alt={`${proj.title} ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky sidebar */}
          <aside className="lg:w-64 shrink-0">
            <div className="sticky top-24 space-y-4">

              {/* Project info card */}
              <div className="bg-slate-50 dark:bg-[#0f172a] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm uppercase tracking-wider pb-3 border-b border-slate-200 dark:border-slate-700">
                  Thông tin dự án
                </h3>
                {proj.clientName && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-brand-green" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase tracking-wide">Khách hàng</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{proj.clientName}</p>
                    </div>
                  </div>
                )}
                {proj.location && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-brand-green" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase tracking-wide">Địa điểm</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{proj.location}</p>
                    </div>
                  </div>
                )}
                {proj.completedAt && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4 text-brand-green" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase tracking-wide">Hoàn thành</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                        {new Date(proj.completedAt).toLocaleDateString('vi-VN', { year: 'numeric', month: 'long' })}
                      </p>
                    </div>
                  </div>
                )}
                {cat && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center shrink-0 text-base">
                      {cat.emoji}
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 uppercase tracking-wide">Danh mục</p>
                      <Link href={`/du-an?category=${proj.category}`}
                        className="text-sm font-semibold text-brand-green hover:underline mt-0.5 block">
                        {cat.label}
                      </Link>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs text-slate-400 pt-3 border-t border-slate-200 dark:border-slate-700">
                  <Eye className="w-3.5 h-3.5" /> {proj.viewCount ?? 0} lượt xem
                </div>
              </div>

              {/* CTA card */}
              <div className="rounded-2xl p-5 relative overflow-hidden" style={{background:'#0f3d2f'}}>
                <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full" style={{background:'rgba(255,255,255,0.06)'}} />
                <div className="absolute right-2 bottom-2 w-12 h-12 rounded-full" style={{background:'rgba(255,255,255,0.06)'}} />
                <p className="font-bold text-base mb-1 relative" style={{color:'#fff'}}>Tư vấn dự án?</p>
                <p className="text-xs mb-4 relative" style={{color:'rgba(255,255,255,0.75)'}}>Kỹ sư Remak sẵn sàng tư vấn miễn phí cho công trình của bạn</p>
                <Link href="/lien-he"
                  className="relative flex items-center justify-center gap-2 w-full text-sm font-bold py-2.5 rounded-xl transition-colors hover:opacity-90"
                  style={{background:'#fff', color:'#0f3d2f'}}>
                  <Phone className="w-4 h-4" /> Liên hệ ngay
                </Link>
              </div>

              {/* Back link */}
              <Link href="/du-an" className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-brand-green transition-colors">
                <ArrowLeft className="w-4 h-4" /> Xem tất cả dự án
              </Link>
            </div>
          </aside>
        </div>

        {/* Related projects */}
        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-slate-100 dark:border-white/5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-1 h-5 bg-brand-green rounded-full inline-block" />
                Dự án liên quan
              </h2>
              <Link href={`/du-an?category=${proj.category}`} className="text-sm text-brand-green font-semibold hover:underline">
                Xem thêm →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {related.map((p: any) => (
                <Link key={p.id} href={`/du-an/${p.slug}`}
                  className="group bg-white dark:bg-[#0f172a] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:-translate-y-0.5">
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                    {p.featuredImage ? (
                      <img src={p.featuredImage} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl text-slate-200">🏗️</div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2 group-hover:text-brand-green transition-colors">{p.title}</h3>
                    {p.location && (
                      <p className="flex items-center gap-1 text-xs text-slate-400 mt-1.5">
                        <MapPin className="w-3 h-3 shrink-0" /> {p.location}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
