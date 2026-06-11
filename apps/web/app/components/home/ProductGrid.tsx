import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getProducts } from '../../../lib/api/products';
import FadeIn from '../ui/FadeIn';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop';

function resolveImage(product: any): string {
  const raw = product.images;
  if (Array.isArray(raw) && raw.length > 0) {
    const first = raw[0];
    return typeof first === 'string' ? first : (first?.image_url ?? first?.url ?? PLACEHOLDER);
  }
  return product.imageUrl ?? PLACEHOLDER;
}

function formatVND(amount: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);
}

function ProductCard({ product, index }: { product: any; index: number }) {
  const image = resolveImage(product);
  const hasPrice = product.price && Number(product.price) > 0;
  const unit = product.unit ?? product.attributes?.unit;

  return (
    <FadeIn direction="up" delay={index * 55} duration={600} bounce={false}>
      <Link
        href={`/san-pham/${product.slug}`}
        className="group bg-white border border-warm-border hover:border-brand-green hover:shadow-[0_12px_40px_rgba(0,0,0,0.10)] transition-all duration-300 overflow-hidden flex flex-col block"
      >
        {/* Image */}
        <div className="relative overflow-hidden bg-cream-2" style={{ paddingBottom: '72%' }}>
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          {product.category?.name && (
            <div className="absolute top-3 left-3 bg-ink/80 text-white text-[9px] font-bold px-2.5 py-1 uppercase tracking-[0.15em] backdrop-blur-sm">
              {product.category.name}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <h3 className="text-sm font-bold text-ink leading-snug mb-3 line-clamp-2 group-hover:text-brand-green transition-colors flex-1">
            {product.name}
          </h3>

          <div className="flex items-center justify-between mt-auto pt-3 border-t border-warm-border">
            <div>
              {hasPrice ? (
                <p className="font-black text-ink text-base leading-none">
                  {formatVND(Number(product.price))}
                  {unit && <span className="text-xs font-normal text-warm-muted ml-1">/{unit}</span>}
                </p>
              ) : (
                <p className="text-brand-green font-bold text-sm">Liên hệ báo giá</p>
              )}
            </div>
            <ArrowRight className="w-4 h-4 text-warm-muted group-hover:text-brand-green group-hover:translate-x-1 transition-all duration-200" />
          </div>
        </div>
      </Link>
    </FadeIn>
  );
}

export default async function ProductGrid() {
  let products: any[] = [];

  try {
    const result = await getProducts({ featured: true, limit: 8 });
    products = Array.isArray(result?.data) ? result.data : [];
  } catch {
    // silent
  }

  if (products.length === 0) return null;

  return (
    <section className="bg-cream py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-6 sm:px-10">

        {/* Section header */}
        <FadeIn direction="up" duration={700} bounce={false}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <div className="inline-flex items-center gap-3 mb-3">
                <div className="h-px w-10 bg-brand-green" />
                <span className="text-brand-green text-[10px] font-bold tracking-[0.25em] uppercase">
                  Sản Phẩm Nổi Bật
                </span>
              </div>
              <h2 className="font-heading font-black text-ink leading-[1.05]" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 3rem)' }}>
                Được Lựa Chọn Nhiều Nhất
              </h2>
              <p className="text-warm-muted text-sm mt-2 max-w-md">
                Vật liệu tiêu biểu đang được các nhà thầu và dự án lớn tin dùng toàn quốc
              </p>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-end shrink-0">
              <Link
                href="/san-pham"
                className="inline-flex items-center gap-2 border-2 border-ink text-ink font-bold px-5 py-3 text-xs uppercase tracking-widest hover:border-brand-green hover:text-brand-green transition-colors"
              >
                Xem Tất Cả <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </FadeIn>

        {/* Product grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {products.map((product: any, i: number) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>

        {/* Category quick-filter tags */}
        <FadeIn direction="up" delay={200} duration={600} bounce={false}>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {[
              { label: 'Cách âm', slug: 'cach-am' },
              { label: 'Cách nhiệt', slug: 'cach-nhiet' },
              { label: 'Tiêu âm', slug: 'tieu-am' },
              { label: 'Chống cháy', slug: 'chong-chay' },
              { label: 'Bảo ôn lạnh', slug: 'bao-on' },
            ].map(({ label, slug }) => (
              <Link
                key={slug}
                href={`/san-pham?category=${slug}`}
                className="px-4 py-2 border border-warm-border text-warm-muted text-xs font-semibold uppercase tracking-wider hover:border-brand-green hover:text-brand-green transition-colors bg-white"
              >
                {label}
              </Link>
            ))}
          </div>
        </FadeIn>

      </div>
    </section>
  );
}
