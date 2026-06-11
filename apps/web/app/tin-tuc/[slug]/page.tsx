import Link from 'next/link';
import Image from 'next/image';
import { Home, ChevronRight, Calendar, User } from 'lucide-react';
import { Metadata, ResolvingMetadata } from 'next';
import { getArticleBySlug } from '../../../lib/api/articles';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  try {
    const article = await getArticleBySlug(slug);
    if (!article) return { title: 'Not Found' };
    return {
      title: article.metaTitle || `${article.title} | Kiến thức Remak`,
      description: article.metaDescription || article.excerpt || undefined,
      openGraph: {
        title: article.metaTitle || article.title,
        description: article.metaDescription || article.excerpt || undefined,
        type: 'article',
        images: article.featuredImage ? [article.featuredImage] : undefined,
      },
    };
  } catch {
    return { title: 'Lỗi tải trang | Remak' };
  }
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;

  let article: any = null;
  try {
    article = await getArticleBySlug(slug);
  } catch {
    // not found
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold text-slate-800">Không tìm thấy bài viết</h1>
      </div>
    );
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt || '',
    author: { '@type': 'Organization', name: 'Remak', url: 'https://tieuam.com' },
    publisher: {
      '@type': 'Organization',
      name: 'Remak',
      logo: { '@type': 'ImageObject', url: 'https://tieuam.com/logo.png' },
    },
    datePublished: article.publishedAt,
    image: article.featuredImage,
  };

  return (
    <main className="min-h-screen bg-slate-50 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container mx-auto px-4 max-w-4xl">
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8 font-medium">
          <Link href="/" className="hover:text-brand-green flex items-center gap-1">
            <Home className="w-4 h-4" /> Trang chủ
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link href="/tin-tuc" className="hover:text-brand-green">
            Tin tức
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-slate-800 line-clamp-1">{article.title}</span>
        </nav>

        <article className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="relative w-full h-64 sm:h-80 md:h-96">
            {article.featuredImage ? (
              <Image
                src={article.featuredImage}
                alt={article.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            ) : (
              <div className="bg-gray-200 w-full h-full flex items-center justify-center">
                <span className="text-gray-500">Không có hình ảnh</span>
              </div>
            )}
          </div>

          <div className="p-6 md:p-10">
            <div className="mb-6">
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 mb-4">
                {article.category?.name || 'Tin tức'}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
                {article.title}
              </h1>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span>{article.author?.fullName || 'Remak Team'}</span>
                </div>
                {article.publishedAt && (
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <time dateTime={article.publishedAt}>
                      {new Date(article.publishedAt).toLocaleDateString('vi-VN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </time>
                  </div>
                )}
              </div>
            </div>

            <div
              className="prose prose-slate max-w-none text-lg leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            <div className="mt-12 pt-8 border-t border-slate-100">
              <div className="flex flex-wrap gap-2">
                <span className="text-sm font-semibold text-slate-500 mr-2">Tags:</span>
                {article.title
                  .split(' ')
                  .slice(0, 4)
                  .map((word: string, i: number) => (
                    <Link
                      key={i}
                      href={`/tim-kiem?q=${encodeURIComponent(word)}`}
                      className="px-3 py-1 bg-slate-100 hover:bg-brand-green/10 text-slate-600 hover:text-brand-green rounded-full text-xs font-medium transition-colors border border-slate-200 hover:border-brand-green/30"
                    >
                      #{word}
                    </Link>
                  ))}
              </div>
            </div>
          </div>
        </article>

        <div className="mt-8 text-center">
          <Link
            href="/tin-tuc"
            className="inline-flex items-center justify-center px-6 py-3 border border-brand-green text-brand-green rounded-full font-medium hover:bg-brand-green hover:text-white transition-colors"
          >
            ← Trở lại danh sách tin tức
          </Link>
        </div>
      </div>
    </main>
  );
}
