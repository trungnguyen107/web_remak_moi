import Link from 'next/link';
import { ChevronRight, SlidersHorizontal, Home } from 'lucide-react';
import ProductCard from '../components/ui/ProductCard';
import { getProducts } from '../../lib/api/products';
import { getCategories } from '../../lib/api/categories';
import SolutionsSection from '../components/home/SolutionsSection';
import { getTranslation } from '../i18n/server';

export const revalidate = 0;

const PAGE_SIZE = 24;

const CATEGORY_ICONS: Record<string, string> = {
  'cach-am': '🔇',
  'cach-nhiet': '🌡️',
  'bao-on-lanh': '❄️',
  'tieu-am': '🎵',
  'chong-chay': '🔥',
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const t = await getTranslation();
  const sp = await searchParams;
  const category = sp.category as string | undefined;
  const q = sp.q as string | undefined;
  const page = Math.max(1, parseInt((sp.page as string) || '1', 10));

  const [productsResult, categoriesResult] = await Promise.allSettled([
    getProducts({ category, q, page, limit: PAGE_SIZE }),
    getCategories(),
  ]);

  const data = productsResult.status === 'fulfilled'
    ? productsResult.value
    : { data: [], meta: { total: 0, totalPages: 0, page: 1, limit: PAGE_SIZE } };
  const categories = categoriesResult.status === 'fulfilled' ? categoriesResult.value : [];
  
  if (productsResult.status === 'rejected') {
    console.error('productsResult rejected:', productsResult.reason);
  }
  const products = data.data;
  const meta = data.meta;
  const sortedProducts = [...products].sort((a, b) => {
    const aSale = a.originalPrice && a.price && a.originalPrice > a.price ? 1 : 0;
    const bSale = b.originalPrice && b.price && b.originalPrice > b.price ? 1 : 0;
    return bSale - aSale;
  });

  const activeCategory = categories.find(c => c.slug === category);

  function pageHref(p: number) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (p > 1) params.set('page', String(p));
    const qs = params.toString();
    return `/san-pham${qs ? '?' + qs : ''}`;
  }

  function catHref(slug?: string) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (slug) params.set('category', slug);
    const qs = params.toString();
    return `/san-pham${qs ? '?' + qs : ''}`;
  }

  const pageTitle = q
    ? `Kết quả: "${q}"`
    : activeCategory
      ? activeCategory.name
      : 'Tất cả sản phẩm';

  const SOLUTION_CATS = [
    { label: 'Cách Âm', slug: 'cach-am', image: 'https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg', emoji: '🔇' },
    { label: 'Cách Nhiệt', slug: 'cach-nhiet', image: 'https://www.tieuam.com/images/products/2021/04/18/resized/cement-xps-thumb_1618748259.jpg', emoji: '🌡️' },
    { label: 'Tiêu Âm', slug: 'tieu-am', image: 'https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg', emoji: '🎵' },
    { label: 'Bảo Ôn Lạnh', slug: 'bao-on-lanh', image: 'https://www.tieuam.com/images/products/2016/06/24/resized/mut-phang_thumb_1466732490.jpg', emoji: '❄️' },
  ];

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#020617]">

      {/* Solution category strip */}
      <div className="bg-white dark:bg-[#0f172a] border-b border-slate-100 dark:border-slate-800">
        <div className="container mx-auto px-4 max-w-7xl py-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SOLUTION_CATS.map((sol) => (
              <Link
                key={sol.slug}
                href={catHref(sol.slug)}
                className={`group relative rounded-xl overflow-hidden h-20 flex items-end transition-all ${category === sol.slug ? 'ring-2 ring-emerald-500 ring-offset-1' : ''}`}
              >
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                  style={{ backgroundImage: `url("${sol.image}")` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="relative z-10 px-3 py-2.5 flex items-center gap-2 w-full">
                  <span className="text-base">{sol.emoji}</span>
                  <span className="text-white font-bold text-sm leading-tight">{sol.label}</span>
                  {category === sol.slug && (
                    <span className="ml-auto bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase">Active</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Breadcrumb bar */}
      <div className="bg-white dark:bg-[#0f172a] border-b border-slate-100 dark:border-slate-800">
        <div className="container mx-auto px-4 max-w-7xl py-2.5">
          <nav className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1">
              <Home className="w-3.5 h-3.5" /> Trang chủ
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/san-pham" className="hover:text-emerald-600 dark:hover:text-emerald-400">Sản phẩm</Link>
            {activeCategory && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-slate-800 dark:text-slate-200 font-medium">{activeCategory.name}</span>
              </>
            )}
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-6">
        <div className="flex gap-6">

          {/* ── Sidebar ────────────────────────────────────────────────── */}
          <aside className="hidden lg:block w-56 shrink-0">
            {/* Search */}
            <form method="GET" action="/san-pham" className="mb-4">
              {category && <input type="hidden" name="category" value={category} />}
              <div className="relative">
                <input
                  type="text"
                  name="q"
                  defaultValue={q}
                  placeholder="Tìm sản phẩm..."
                  className="w-full pl-3 pr-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder-slate-400 rounded-lg text-sm focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500"
                />
              </div>
            </form>

            {/* Categories */}
            <div className="bg-white dark:bg-[#0f172a] rounded-xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="px-4 py-2.5 bg-emerald-600 text-white">
                <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Danh mục
                </h3>
              </div>
              <nav className="py-1">
                <Link
                  href={catHref()}
                  className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                    !category
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 font-bold border-l-2 border-l-emerald-600'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400'
                  }`}
                >
                  <span className="text-base">🏷️</span>
                  Tất cả sản phẩm
                </Link>
                {categories.map((cat: any) => (
                  <Link
                    key={cat.id}
                    href={catHref(cat.slug)}
                    className={`flex items-center justify-between gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                      category === cat.slug
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 font-bold border-l-2 border-l-emerald-600'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-base">{CATEGORY_ICONS[cat.slug] ?? '📦'}</span>
                      <span className="line-clamp-1">{cat.name}</span>
                    </span>
                    {cat._count?.products != null && (
                      <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-full px-1.5 py-0.5">
                        {cat._count.products}
                      </span>
                    )}
                  </Link>
                ))}
              </nav>
            </div>

            {/* CTA box */}
            <div className="mt-4 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl p-4 text-white shadow-sm">
              <p className="font-bold text-sm mb-1">Cần tư vấn?</p>
              <p className="text-xs text-emerald-50 mb-3">Kỹ sư Remak hỗ trợ 24/7</p>
              <Link href="/lien-he" className="block w-full bg-slate-900 dark:bg-slate-950 text-white text-xs font-bold text-center py-2.5 rounded-lg hover:bg-slate-800 dark:hover:bg-black transition-colors shadow-sm">
                Liên hệ ngay →
              </Link>
            </div>
          </aside>

          {/* ── Main content ───────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  {pageTitle}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
                  {meta.total > 0 ? `${meta.total} sản phẩm` : 'Không có sản phẩm'}
                </p>
              </div>

              {/* Mobile category filter */}
              <form method="GET" action="/san-pham" className="flex gap-2 lg:hidden">
                {q && <input type="hidden" name="q" value={q} />}
                <select
                  name="category"
                  defaultValue={category ?? ''}
                  className="flex-1 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-2 rounded-lg text-sm outline-none focus:border-emerald-500"
                >
                  <option value="">Tất cả danh mục</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold">
                  Lọc
                </button>
              </form>

              {/* Active filter tags */}
              <div className="flex flex-wrap gap-2">
                {q && (
                  <Link href={category ? `/san-pham?category=${category}` : '/san-pham'}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    🔍 "{q}" ✕
                  </Link>
                )}
              </div>
            </div>

            {/* Product grid */}
            {sortedProducts.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-[#0f172a] border border-slate-100 dark:border-slate-800 rounded-xl">
                <div className="text-5xl mb-4">📦</div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Không tìm thấy sản phẩm phù hợp.</p>
                <Link href="/san-pham" className="mt-4 inline-block text-sm text-emerald-600 font-semibold hover:underline">
                  Xem tất cả sản phẩm →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {sortedProducts.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div className="mt-10 flex justify-center items-center gap-1.5">
                {page > 1 && (
                  <Link href={pageHref(page - 1)}
                    className="px-3 py-2 border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:border-brand-green hover:text-brand-green transition-colors">
                    ←
                  </Link>
                )}
                {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === meta.totalPages || Math.abs(p - page) <= 2)
                  .reduce<(number | '...')[]>((acc, p, i, arr) => {
                    if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push('...');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) =>
                    p === '...' ? (
                      <span key={`e-${i}`} className="px-2 text-slate-400 text-sm">…</span>
                    ) : (
                      <Link key={p} href={pageHref(p as number)}
                        className={`px-3 py-2 border rounded-lg text-sm font-medium transition-colors ${
                          p === page
                            ? 'bg-brand-green text-white border-brand-green'
                            : 'bg-white dark:bg-[#0f172a] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-brand-green hover:text-brand-green'
                        }`}>
                        {p}
                      </Link>
                    )
                  )}
                {page < meta.totalPages && (
                  <Link href={pageHref(page + 1)}
                    className="px-3 py-2 border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:border-brand-green hover:text-brand-green transition-colors">
                    →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════
          SOLUTIONS SECTION (Tư vấn giải pháp)
      ════════════════════════════════════════════════ */}
      <SolutionsSection 
        texts={{
          consulting: t('sol_consulting'),
          heading: t('sol_heading'),
          desc: t('sol_desc'),
          details: t('sol_details')
        }}
      />
    </main>
  );
}
