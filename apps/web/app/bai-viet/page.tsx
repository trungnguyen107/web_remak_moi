import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, Eye, Calendar, User } from 'lucide-react';
import { notFound } from 'next/navigation';

export const revalidate = 0;

type Article = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  category: { id: number; name: string; slug: string } | null;
  author: { id: number; fullName: string; avatarUrl: string | null } | null;
  status: string;
  publishedAt: string | null;
  viewCount: number;
  metaTitle: string | null;
  metaDescription: string | null;
};

type Meta = { total: number; page: number; limit: number; totalPages: number };

async function fetchArticles(page: number, category?: string): Promise<{ data: Article[]; meta: Meta } | null> {
  try {
    const params = new URLSearchParams({ page: String(page), limit: '12' });
    if (category) params.set('category', category);
    const res = await fetch(`http://localhost:4000/api/articles?${params}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default async function BaiVietPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const params = await searchParams;
  const currentPage = Math.max(1, parseInt(params.page ?? '1', 10));
  const category = params.category;

  const result = await fetchArticles(currentPage, category);
  const articles = result?.data ?? [];
  const meta = result?.meta ?? { total: 0, page: 1, limit: 12, totalPages: 1 };

  return (
    <main className="min-h-screen bg-white dark:bg-[#0a0a0a]">
      {/* Header */}
      <section className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-6 max-w-6xl">
          <nav className="flex items-center gap-2 text-sm text-slate-400 mb-6">
            <Link href="/" className="hover:text-white transition-colors">Trang chủ</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Bài viết</span>
          </nav>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4">Tin tức &amp; Bài viết</h1>
          <p className="text-slate-400 text-lg max-w-2xl">
            Kiến thức chuyên sâu về vật liệu cách âm, cách nhiệt, tiêu âm và các giải pháp công trình.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="container mx-auto px-6 max-w-6xl">
          {articles.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-2">Chưa có bài viết nào</h2>
              <p className="text-slate-500 dark:text-slate-400">Hãy quay lại sau để xem các bài viết mới nhất.</p>
              <Link href="/" className="mt-6 inline-block text-sm font-semibold text-green-700 hover:underline">
                ← Về trang chủ
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {articles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-16">
                  {currentPage > 1 && (
                    <PaginationLink
                      href={buildPageUrl(currentPage - 1, category)}
                      label="← Trang trước"
                    />
                  )}
                  {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                    <PaginationLink
                      key={p}
                      href={buildPageUrl(p, category)}
                      label={String(p)}
                      active={p === currentPage}
                    />
                  ))}
                  {currentPage < meta.totalPages && (
                    <PaginationLink
                      href={buildPageUrl(currentPage + 1, category)}
                      label="Trang sau →"
                    />
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <Link href={`/bai-viet/${article.slug}`} className="group block bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-sm hover:shadow-md border border-slate-100 dark:border-slate-800 transition-shadow">
      {/* Image */}
      <div className="relative aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
        {article.featuredImage ? (
          <Image
            src={article.featuredImage}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-green-800 to-slate-700 flex items-center justify-center">
            <svg className="w-12 h-12 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {article.category && (
          <span className="absolute top-3 left-3 bg-green-700 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            {article.category.name}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-5">
        <h2 className="font-bold text-slate-900 dark:text-white text-lg leading-snug mb-2 line-clamp-2 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">
          {article.title}
        </h2>
        {article.excerpt && (
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed line-clamp-2 mb-4">
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {article.author && (
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {article.author.fullName}
              </span>
            )}
            {article.publishedAt && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(article.publishedAt).toLocaleDateString('vi-VN')}
              </span>
            )}
          </div>
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {article.viewCount}
          </span>
        </div>
      </div>
    </Link>
  );
}

function buildPageUrl(page: number, category?: string): string {
  const p = new URLSearchParams();
  if (page > 1) p.set('page', String(page));
  if (category) p.set('category', category);
  const qs = p.toString();
  return `/bai-viet${qs ? `?${qs}` : ''}`;
}

function PaginationLink({ href, label, active }: { href: string; label: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-green-700 text-white'
          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
      }`}
    >
      {label}
    </Link>
  );
}
