import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import NewsClient from './NewsClient';
import { getArticles } from '../../lib/api/articles';

export const metadata = {
  title: 'Tin tức & Kiến thức chuyên ngành | Remak Việt Nam',
  description:
    'Tổng hợp tin tức, kiến thức chuyên ngành về giải pháp cách âm, cách nhiệt, bảo ôn chống cháy.',
};

export const revalidate = 0;

export default async function NewsPage() {
  let articles: any[] = [];
  try {
    const result = await getArticles({ limit: 24 });
    articles = result.data.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      content: a.excerpt || a.content,
      createdAt: a.publishedAt,
      updatedAt: a.publishedAt,
      coverImage: a.featuredImage,
      category: a.category?.name,
      category_slug: a.category?.slug,
    }));
  } catch (error) {
    console.error('Failed to fetch articles:', error);
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-slate-900 text-white py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-green rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 -left-24 w-72 h-72 bg-brand-orange rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <nav className="flex items-center gap-2 text-sm text-slate-400 mb-6 font-medium">
            <Link href="/" className="hover:text-brand-green flex items-center gap-1">
              <Home className="w-4 h-4" /> Trang chủ
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Tin tức & Kiến thức</span>
          </nav>

          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold font-heading mb-6 leading-tight">
              Góc Chuyên Gia &<br />
              <span className="text-brand-green">Kiến Thức Ngành</span>
            </h1>
            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              Cập nhật những xu hướng mới nhất, giải pháp thi công tối ưu và kiến thức chuyên sâu
              về vật liệu cách âm, cách nhiệt, bảo ôn chống cháy từ đội ngũ chuyên gia Remak.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <NewsClient initialArticles={articles} />
        </div>
      </section>
    </main>
  );
}
