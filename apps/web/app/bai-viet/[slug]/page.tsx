import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ChevronRight, Eye, Calendar, User, ArrowLeft, Share2 } from 'lucide-react';
import type { Metadata } from 'next';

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

async function fetchArticle(slug: string): Promise<Article | null> {
  try {
    const res = await fetch(`http://localhost:4000/api/articles/${slug}`, { cache: 'no-store' });
    if (res.status === 404) return null;
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchArticle(slug);
  if (!article) return { title: 'Bài viết không tồn tại' };

  return {
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt || undefined,
    openGraph: {
      title: article.metaTitle || article.title,
      description: article.metaDescription || article.excerpt || undefined,
      images: article.featuredImage ? [{ url: article.featuredImage }] : [],
      type: 'article',
      publishedTime: article.publishedAt || undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await fetchArticle(slug);

  if (!article) notFound();

  const hasImage = article.featuredImage && article.featuredImage.startsWith('http');

  return (
    <main className="min-h-screen bg-white dark:bg-[#0a0a0a]">
      <style>{`
        .article-content { line-height: 1.8; color: inherit; }
        .article-content p { margin-bottom: 1.25rem; }
        .article-content h2 { font-size: 1.5rem; font-weight: 800; margin: 2rem 0 1rem; color: inherit; }
        .article-content h3 { font-size: 1.25rem; font-weight: 700; margin: 1.75rem 0 0.75rem; color: inherit; }
        .article-content ul, .article-content ol { padding-left: 1.5rem; margin-bottom: 1.25rem; }
        .article-content ul { list-style-type: disc; }
        .article-content ol { list-style-type: decimal; }
        .article-content li { margin-bottom: 0.5rem; }
        .article-content a { color: #15803d; text-decoration: underline; }
        .article-content a:hover { color: #166534; }
        .article-content blockquote { border-left: 4px solid #15803d; padding-left: 1rem; margin: 1.5rem 0; font-style: italic; color: #64748b; }
        .article-content table { width: 100%; border-collapse: collapse; margin-bottom: 1.25rem; }
        .article-content th, .article-content td { border: 1px solid #e2e8f0; padding: 0.5rem 0.75rem; text-align: left; }
        .article-content th { background: #f8fafc; font-weight: 600; }
        .article-content img { max-width: 100%; height: auto; border-radius: 0.5rem; margin: 1rem 0; }
        .article-content strong { font-weight: 700; }
      `}</style>

      {/* Hero */}
      <div className="relative">
        {hasImage ? (
          <div className="relative h-[40vh] md:h-[55vh] overflow-hidden">
            <Image
              src={article.featuredImage!}
              alt={article.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
              <div className="container mx-auto max-w-4xl">
                <HeroBreadcrumb article={article} />
                <h1 className="text-2xl md:text-4xl lg:text-5xl font-black text-white leading-tight mt-4 mb-4">
                  {article.title}
                </h1>
                <ArticleMeta article={article} light />
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900 py-16 px-6">
            <div className="container mx-auto max-w-4xl">
              <HeroBreadcrumb article={article} />
              <h1 className="text-2xl md:text-4xl lg:text-5xl font-black text-white leading-tight mt-4 mb-4">
                {article.title}
              </h1>
              <ArticleMeta article={article} light />
            </div>
          </div>
        )}
      </div>

      {/* Article Body */}
      <div className="container mx-auto max-w-4xl px-6 py-12">
        {article.excerpt && (
          <p className="text-lg text-slate-600 dark:text-slate-400 border-l-4 border-green-700 pl-5 mb-10 italic leading-relaxed">
            {article.excerpt}
          </p>
        )}

        <div
          className="article-content text-slate-800 dark:text-slate-200"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Footer actions */}
        <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Link
            href="/bai-viet"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-green-700 dark:hover:text-green-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại danh sách bài viết
          </Link>

          {/* Share — decorative */}
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Share2 className="w-4 h-4" />
            <span>Chia sẻ:</span>
            <button className="px-3 py-1 bg-blue-600 text-white rounded text-xs font-semibold hover:bg-blue-700 transition-colors">Facebook</button>
            <button className="px-3 py-1 bg-sky-500 text-white rounded text-xs font-semibold hover:bg-sky-600 transition-colors">Twitter</button>
          </div>
        </div>
      </div>
    </main>
  );
}

function HeroBreadcrumb({ article }: { article: Article }) {
  return (
    <nav className="flex items-center gap-2 text-sm text-slate-400">
      <Link href="/" className="hover:text-white transition-colors">Trang chủ</Link>
      <ChevronRight className="w-4 h-4" />
      <Link href="/bai-viet" className="hover:text-white transition-colors">Bài viết</Link>
      <ChevronRight className="w-4 h-4" />
      <span className="text-white line-clamp-1 max-w-[200px]">{article.title}</span>
    </nav>
  );
}

function ArticleMeta({ article, light }: { article: Article; light?: boolean }) {
  const cls = light ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400';
  return (
    <div className={`flex flex-wrap items-center gap-4 text-sm ${cls}`}>
      {article.category && (
        <Link
          href={`/bai-viet?category=${article.category.slug}`}
          className="bg-green-700 text-white text-xs font-bold px-2.5 py-1 rounded-full hover:bg-green-600 transition-colors"
        >
          {article.category.name}
        </Link>
      )}
      {article.author && (
        <span className="flex items-center gap-1.5">
          <User className="w-3.5 h-3.5" />
          {article.author.fullName}
        </span>
      )}
      {article.publishedAt && (
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {new Date(article.publishedAt).toLocaleDateString('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' })}
        </span>
      )}
      <span className="flex items-center gap-1.5">
        <Eye className="w-3.5 h-3.5" />
        {article.viewCount} lượt xem
      </span>
    </div>
  );
}
