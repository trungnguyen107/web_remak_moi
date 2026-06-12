import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronRight, Home, Star } from 'lucide-react';
import { Metadata, ResolvingMetadata } from 'next';
import { getTranslation } from '../../i18n/server';
import DetailAddToCartButton from '../../components/ui/DetailAddToCartButton';
import WishlistButton from '../../components/ui/WishlistButton';
import { getProductBySlug } from '../../../lib/api/products';

type Props = { params: Promise<{ slug: string }> };

const PLACEHOLDER = 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=600&auto=format&fit=crop';

function resolveImages(product: any): string[] {
  const raw = product.images;
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((img: any) => (typeof img === 'string' ? img : img?.image_url ?? img?.url ?? '')).filter(Boolean);
  }
  return [PLACEHOLDER];
}

export async function generateMetadata({ params }: Props, _parent: ResolvingMetadata): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProductBySlug(slug);
    return {
      title: product.metaTitle || `${product.name} | Remak® tieuam.com`,
      description: product.metaDescription || product.shortDescription || product.description,
      alternates: { canonical: `https://tieuam.com/san-pham/${slug}` },
      openGraph: {
        title: product.metaTitle || product.name,
        description: product.metaDescription || product.description,
        images: resolveImages(product),
      },
    };
  } catch {
    return { title: 'Lỗi tải trang | Remak' };
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const t = await getTranslation();

  let product: any = null;
  try {
    product = await getProductBySlug(slug);
  } catch {
    /* handled below */
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold text-slate-800">Không tìm thấy sản phẩm</h1>
      </div>
    );
  }

  const images = resolveImages(product);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: images[0],
    description: product.description,
    brand: { '@type': 'Brand', name: product.brand?.name || 'Remak' },
    ...(product.avgRating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: String(product.avgRating),
        reviewCount: String(product.reviewCount || 1),
        bestRating: '5',
        worstRating: '1',
      },
    }),
    offers: {
      '@type': 'Offer',
      price: product.price || 0,
      priceCurrency: 'VND',
      availability: product.stockQuantity > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'https://tieuam.com/' },
      { '@type': 'ListItem', position: 2, name: 'Sản phẩm', item: 'https://tieuam.com/san-pham' },
      { '@type': 'ListItem', position: 3, name: product.name },
    ],
  };

  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <div className="container mx-auto px-4 max-w-7xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">
          <Link href="/" className="hover:text-brand-green flex items-center gap-1"><Home className="w-4 h-4" /> {t('home')}</Link>
          <ChevronRight className="w-4 h-4" />
          <Link href="/san-pham" className="hover:text-brand-green">{t('products')}</Link>
          {product.category && (
            <>
              <ChevronRight className="w-4 h-4" />
              <Link href={`/san-pham?category=${product.category.slug}`} className="hover:text-brand-green">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="w-4 h-4" />
          <span className="text-slate-800 dark:text-slate-200 line-clamp-1">{product.name}</span>
        </nav>

        {/* Main card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-lg border border-brand-green/20 dark:border-brand-green/10 overflow-hidden relative">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Image */}
            <div className="relative w-full min-h-[400px] md:min-h-full border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              {discount && (
                <div className="absolute top-6 left-6 z-10 bg-red-500 text-white text-base font-black px-4 py-2 rounded-xl shadow-lg transform -rotate-3">
                  GIẢM {discount}%
                </div>
              )}
              {product.isFeatured && (
                <div className="absolute top-6 right-6 z-10 bg-brand-orange text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md uppercase tracking-widest">
                  HOT SALE
                </div>
              )}
              <Image
                src={images[0]}
                alt={product.name}
                fill
                className="object-contain p-4 md:p-12 hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            </div>

            {/* Info */}
            <div className="p-8 lg:p-12 bg-slate-50/50 dark:bg-slate-800/20">
              {product.category && (
                <div className="inline-block px-4 py-1.5 bg-brand-green/10 text-brand-green rounded-full text-xs font-black uppercase tracking-widest mb-4">
                  {product.category.name}
                </div>
              )}

              <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white font-heading mb-4 leading-tight">
                {product.name}
              </h1>

              {product.avgRating > 0 && (
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex text-yellow-400">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-5 h-5 ${s <= Math.round(product.avgRating) ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                    {product.avgRating.toFixed(1)} ({product.reviewCount} đánh giá thực tế)
                  </span>
                </div>
              )}

              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-brand-green/20 dark:border-brand-green/10 shadow-sm mb-8">
                <div className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Giá Tốt Nhất</div>
                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <div className="text-4xl font-black text-red-500 leading-none flex items-baseline gap-1">
                    {product.price ? `${new Intl.NumberFormat('vi-VN').format(product.price)} ₫` : t('price_contact')}
                    {(product.unit || product.attributes?.unit) && (
                      <span className="text-xl font-medium text-slate-500 dark:text-slate-400">/ {product.unit || product.attributes?.unit}</span>
                    )}
                  </div>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <div className="text-lg font-medium text-slate-400 dark:text-slate-500 line-through pb-1">
                      {new Intl.NumberFormat('vi-VN').format(product.originalPrice)} ₫
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4 mb-8 bg-brand-green/5 dark:bg-brand-green/10 p-6 rounded-2xl border border-brand-green/10 dark:border-brand-green/20">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 bg-brand-green rounded-full"></span> Đặc tính nổi bật
                </h3>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm font-medium">
                  {product.shortDescription || product.description?.replace(/<[^>]*>?/gm, '').substring(0, 150) + '...'}
                </p>
                <div className="grid grid-cols-1 gap-2 pt-2">
                  {[
                    'Sản phẩm chính hãng 100%, có đầy đủ CO/CQ',
                    'Đạt tiêu chuẩn QCVN và hệ số truyền nhiệt thấp',
                    'Hỗ trợ bóc tách khối lượng và dự toán miễn phí',
                  ].map((c, i) => (
                    <div key={i} className="flex items-start text-sm text-slate-800 dark:text-slate-200 font-semibold">
                      <Check className="w-5 h-5 text-brand-green mr-3 flex-shrink-0" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <DetailAddToCartButton product={{
                    id: product.id,
                    name: product.name,
                    price: product.price || t('price_contact'),
                    image: images[0],
                  }} />
                </div>
                <WishlistButton productId={product.id} />
              </div>
            </div>
          </div>
        </div>

        {/* Giải pháp phù hợp */}
        <div className="mt-8 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-8">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Giải pháp phù hợp với sản phẩm này</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Cách âm công trình', slug: 'cach-am', color: 'text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:border-brand-green hover:text-brand-green' },
              { label: 'Cách nhiệt & Chống nóng', slug: 'cach-nhiet', color: 'text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-900/20 hover:border-brand-green hover:text-brand-green' },
              { label: 'Bảo ôn lạnh công nghiệp', slug: 'bao-on', color: 'text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-900/50 bg-cyan-50 dark:bg-cyan-900/20 hover:border-brand-green hover:text-brand-green' },
              { label: 'Tiêu âm không gian đặc biệt', slug: 'tieu-am', color: 'text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-900/50 bg-teal-50 dark:bg-teal-900/20 hover:border-brand-green hover:text-brand-green' },
            ].map(sol => (
              <Link key={sol.slug} href={`/giai-phap/${sol.slug}`}
                className={`px-4 py-2 rounded-full border text-sm font-semibold transition-all ${sol.color}`}>
                → {sol.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Nội dung chi tiết */}
        <div className="mt-8 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-8 lg:p-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">{t('product_details')}</h2>
          <div
            className="prose prose-lg prose-slate dark:prose-invert max-w-none prose-headings:font-heading prose-headings:text-slate-900 dark:prose-headings:text-white prose-a:text-brand-green mb-12"
            dangerouslySetInnerHTML={{ __html: product.description || '<p>Đang cập nhật thông tin chi tiết...</p>' }}
          />

          <div className="flex flex-wrap gap-2 mb-12">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mr-2 flex items-center">Tags:</span>
            {['Vật liệu cách âm', 'Remak', product.category?.name || 'Cách âm', 'Vật liệu xây dựng'].map(tag => (
              <Link key={tag} href={`/tim-kiem?q=${encodeURIComponent(tag)}`}
                className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-brand-green/10 dark:hover:bg-brand-green/20 text-slate-600 dark:text-slate-300 hover:text-brand-green rounded-full text-xs font-medium transition-colors border border-slate-200 dark:border-slate-700 hover:border-brand-green/30">
                #{tag}
              </Link>
            ))}
          </div>

          {/* Reviews */}
          <div className="mt-12 border-t border-slate-100 dark:border-slate-800 pt-12">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-400 fill-current" /> Đánh giá từ khách hàng
            </h3>

            {product.reviewCount > 0 ? (
              <div className="grid md:grid-cols-3 gap-8 mb-8">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl flex flex-col items-center justify-center border border-slate-100 dark:border-slate-800">
                  <div className="text-5xl font-black text-slate-900 dark:text-white mb-2">{product.avgRating.toFixed(1)}</div>
                  <div className="flex text-yellow-400 mb-2">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-5 h-5 ${s <= Math.round(product.avgRating) ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} />
                    ))}
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">Dựa trên {product.reviewCount} đánh giá</div>
                </div>

                <div className="md:col-span-2 space-y-3">
                  {[5, 4, 3, 2, 1].map(star => {
                    const count = product.reviews?.filter((r: any) => Math.round(r.rating) === star).length ?? 0;
                    const pct = product.reviewCount > 0 ? (count / product.reviewCount) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center text-sm">
                        <span className="w-12 text-slate-600 dark:text-slate-400 font-medium">{star} Sao</span>
                        <div className="flex-1 h-3 mx-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-8 text-right text-slate-500 dark:text-slate-400">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-slate-500 dark:text-slate-400 mb-8">Chưa có đánh giá. Hãy là người đầu tiên!</p>
            )}

            {product.reviews?.length > 0 && (
              <div className="space-y-6">
                {product.reviews.slice(0, 5).map((review: any) => (
                  <div key={review.id} className="p-6 border border-slate-100 dark:border-slate-800 rounded-2xl hover:shadow-md transition-shadow bg-white dark:bg-slate-800/50">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-brand-green/10 text-brand-green rounded-full flex items-center justify-center font-bold uppercase">
                          {(review.reviewerName || 'K').charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{review.reviewerName || 'Khách hàng'}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">Đã mua hàng tại Remak</div>
                        </div>
                      </div>
                      <div className="flex text-yellow-400 text-sm">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Zalo CTA */}
          <div className="mt-16 border-t border-slate-100 dark:border-slate-800 pt-12">
            <div className="rounded-2xl bg-gradient-to-br from-[#0068FF]/10 to-brand-green/10 dark:from-[#0068FF]/20 dark:to-brand-green/20 border border-[#0068FF]/20 dark:border-[#0068FF]/30 p-8 text-center">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Cần Tư Vấn Kỹ Thuật Cho Công Trình?</h3>
              <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-xl mx-auto">
                Gửi bản vẽ hoặc mô tả yêu cầu qua Zalo — kỹ sư Remak phản hồi trong vòng 30 phút và bóc tách khối lượng miễn phí.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a href="https://zalo.me/84938993665" target="_blank" rel="noopener noreferrer"
                  className="bg-[#0068FF] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-[#0052cc] transition-colors shadow-lg shadow-[#0068FF]/30">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 11.5C21 16.1944 16.9706 20 12 20C10.7962 20 9.64687 19.7821 8.59997 19.3871C8.2435 19.2526 7.85437 19.2559 7.49842 19.3957L4.69837 20.496C4.15064 20.7112 3.61461 20.1873 3.82098 19.6385L4.85816 16.8805C4.98687 16.5383 4.98184 16.1585 4.84478 15.8202C4.30561 14.4893 4 13.0287 4 11.5C4 6.80558 8.02944 3 13 3C17.9706 3 22 6.80558 22 11.5Z"/>
                  </svg>
                  Nhắn Zalo — Tư Vấn Ngay
                </a>
                <Link href="/giai-phap"
                  className="inline-flex items-center gap-2 border-2 border-brand-green text-brand-green dark:border-emerald-500 dark:text-emerald-500 px-8 py-3 rounded-xl font-bold hover:bg-brand-green hover:text-white dark:hover:bg-emerald-500 dark:hover:text-white transition-colors">
                  Xem Giải Pháp Phù Hợp
                </Link>
              </div>
              <p className="mt-4 text-xs text-slate-400">Phản hồi trong 30 phút · Miễn phí tư vấn & bóc tách khối lượng</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
