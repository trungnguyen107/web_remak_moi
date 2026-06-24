import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronRight, Home, Star } from 'lucide-react';
import { Metadata, ResolvingMetadata } from 'next';
import { getTranslation } from '../../i18n/server';
import ProductPurchaseSection from '../../components/ui/ProductPurchaseSection';
import { getProductBySlug, getProducts } from '../../../lib/api/products';
import { getCategories } from '../../../lib/api/categories';
import FlashSaleCountdown from '../../components/ui/FlashSaleCountdown';
import ProductTabs from '../../components/ui/ProductTabs';
import ProductImageGallery from '../../components/ui/ProductImageGallery';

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
  let categories: any[] = [];
  let relatedProducts: any[] = [];
  const headings: { text: string; id: string }[] = [];
  try {
    product = await getProductBySlug(slug);
    if (product) {
      if (product.description) {
        let index = 1;
        product.description = product.description.replace(/<h2([^>]*)>(.*?)<\/h2>/g, (match: string, attrs: string, text: string) => {
          const plainText = text.replace(/<[^>]*>/g, '').trim();
          const id = `heading-${index++}`;
          headings.push({ text: plainText, id });
          return `<h2${attrs} id="${id}">${text}</h2>`;
        });
      }
      if (product.category?.slug) {
        const relatedRes = await getProducts({ category: product.category.slug, limit: 6 });
        relatedProducts = relatedRes.data.filter((p: any) => p.id !== product.id).slice(0, 5);
      }
    }
    categories = await getCategories().catch(() => []);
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


        {/* Main card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-lg border border-brand-green/20 dark:border-brand-green/10 overflow-hidden relative">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Image */}
            <div className="relative w-full border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
              <ProductImageGallery images={images} name={product.name} discount={discount} isFeatured={product.isFeatured} />
            </div>

            {/* Info */}
            <div className="p-8 lg:p-12 bg-slate-50/50 dark:bg-slate-800/20">
              {product.flashSale && (
                <FlashSaleCountdown endTime={product.flashSale.endTime} />
              )}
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
                    {product.price ? `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(product.price)} ₫` : t('price_contact')}
                    {!!(product.unit || product.attributes?.unit) && (
                      <span className="text-xl font-medium text-slate-500 dark:text-slate-400">/ {product.unit || product.attributes?.unit}</span>
                    )}
                  </div>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <div className="text-lg font-medium text-slate-400 dark:text-slate-500 line-through pb-1">
                      {new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(product.originalPrice)} ₫
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4 mb-6 bg-brand-green/5 dark:bg-brand-green/10 p-6 rounded-2xl border border-brand-green/10 dark:border-brand-green/20">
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

              <ProductPurchaseSection product={{
                id: product.id,
                name: product.name,
                price: product.price || 0,
                originalPrice: product.originalPrice,
                images,
                sku: product.sku,
                unit: product.unit || product.attributes?.unit,
                attributes: product.attributes,
                shortDescription: product.shortDescription,
                description: product.description,
                stockQuantity: product.stockQuantity,
                variants: product.variants ?? [],
              }} />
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

        {/* Two Column Layout: Main Content + Sidebar */}
        <div className="grid lg:grid-cols-12 gap-8 mt-12">
          {/* Main Column: Tabs & Detailed Article Description */}
          <div className="lg:col-span-8 space-y-8">
            <ProductTabs 
              description={product.description}
              attributes={product.attributes || {}}
              reviews={product.reviews || []}
              reviewCount={product.reviewCount || 0}
              avgRating={product.avgRating || 0}
              productName={product.name}
              categoryName={product.category?.name}
              headings={headings}
            />
          </div>

          {/* Sidebar Column */}
          <div className="lg:col-span-4 space-y-6">
            {/* Category List */}
            {categories.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800/60 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-4 bg-brand-green rounded-full"></span>
                  Danh mục vật liệu
                </h3>
                <ul className="space-y-1">
                  {categories.map((cat: any) => (
                    <li key={cat.id}>
                      <Link 
                        href={`/san-pham?category=${cat.slug}`} 
                        className={`flex justify-between items-center text-sm px-3 py-2 rounded-xl transition-all hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                          product.category?.slug === cat.slug 
                            ? 'text-brand-green font-bold bg-brand-green/5 dark:bg-brand-green/10' 
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 px-2 py-0.5 rounded-full">
                          {cat._count?.products ?? cat.productCount ?? 0}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800/60 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-4 bg-brand-green rounded-full"></span>
                  Sản phẩm cùng loại
                </h3>
                <div className="space-y-4">
                  {relatedProducts.map((p: any) => {
                    const pImages = resolveImages(p);
                    return (
                      <Link key={p.id} href={`/san-pham/${p.slug}`} className="flex gap-3 group">
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800 flex-shrink-0 border border-slate-100 dark:border-slate-800">
                          <Image 
                            src={pImages[0]} 
                            alt={p.name} 
                            fill 
                            className="object-cover group-hover:scale-105 transition-transform duration-350" 
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-brand-green transition-colors line-clamp-2 leading-snug">
                            {p.name}
                          </h4>
                          <p className="text-xs text-brand-orange font-bold mt-1">
                            {p.price ? `${new Intl.NumberFormat('vi-VN').format(p.price)} ₫` : 'Báo giá sỉ'}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Wholesale Quote Banner */}
            <div className="bg-gradient-to-br from-brand-green to-brand-green-hover text-white rounded-3xl p-6 shadow-md border border-brand-green/10">
              <h4 className="font-bold text-lg mb-2">Mua hàng số lượng lớn?</h4>
              <p className="text-xs text-white/85 mb-4 leading-relaxed">
                Nhận ngay báo giá đại lý chiết khấu cao từ nhà máy Remak Vietnam. Hỗ trợ tư vấn kỹ thuật & giao hàng toàn quốc.
              </p>
              <div className="space-y-2">
                <a 
                  href="https://zalo.me/746953828635673162" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-white text-brand-green font-bold text-xs rounded-xl hover:bg-slate-50 transition-colors shadow-sm uppercase tracking-wider"
                >
                  Báo giá sỉ qua Zalo OA
                </a>
                <a 
                  href="tel:0936106338" 
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-white/10 text-white font-bold text-xs rounded-xl hover:bg-white/20 transition-colors border border-white/25 uppercase tracking-wider"
                >
                  Hotline: 0936.106.338
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Zalo CTA */}
        <div className="mt-16 border-t border-slate-100 dark:border-slate-800 pt-12">
          <div className="rounded-2xl bg-gradient-to-br from-[#0068FF]/10 to-brand-green/10 dark:from-[#0068FF]/20 dark:to-brand-green/20 border border-[#0068FF]/20 dark:border-[#0068FF]/30 p-8 text-center">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Cần Tư Vấn Kỹ Thuật Cho Công Trình?</h3>
            <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-xl mx-auto">
              Gửi bản vẽ hoặc mô tả yêu cầu qua Zalo — kỹ sư Remak phản hồi trong vòng 30 phút và bóc tách khối lượng miễn phí.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="https://zalo.me/746953828635673162" target="_blank" rel="noopener noreferrer"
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
    </main>
  );
}
