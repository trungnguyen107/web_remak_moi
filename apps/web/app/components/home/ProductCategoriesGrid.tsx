import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import FadeIn from '../ui/FadeIn';

const CATEGORIES = [
  {
    slug: 'cach-am',
    name: 'Vật Liệu Cách Âm',
    desc: 'Bông khoáng Rockwool, Glasswool, tấm cách âm chuyên dụng cho vách, trần, sàn công trình',
    image: 'https://www.tieuam.com/images/slideshow/2021/03/26/slideshow_large/giai_phap_cach_am_banner_1616745454.jpg',
    count: '50+',
  },
  {
    slug: 'tieu-am',
    name: 'Vật Liệu Tiêu Âm',
    desc: 'Gỗ đục lỗ, gỗ xẻ rãnh, foam gai, tấm sợi ép polyester cho phòng thu và hội trường',
    image: 'https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg',
    count: '40+',
  },
  {
    slug: 'cach-nhiet',
    name: 'Vật Liệu Cách Nhiệt',
    desc: 'Xốp XPS, PE Foam, túi khí nhôm, ống bảo ôn lạnh cho công trình tiết kiệm năng lượng',
    image: 'https://www.tieuam.com/images/products/2021/04/18/resized/cement-xps-thumb_1618748259.jpg',
    count: '35+',
  },
  {
    slug: 'chong-chay',
    name: 'Vật Liệu Chống Cháy',
    desc: 'Rockwool chịu nhiệt, tấm chống cháy đạt chuẩn PCCC cho nhà máy và công trình công nghiệp',
    image: 'https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg',
    count: '20+',
  },
  {
    slug: 'phu-kien',
    name: 'Phụ Kiện Thi Công',
    desc: 'Keo dán, băng keo cách âm, vít nở, khung xương, ty treo và phụ kiện chuyên dụng',
    image: 'https://www.tieuam.com/images/products/2016/06/24/resized/mut-phang_thumb_1466732490.jpg',
    count: '30+',
  },
];

export default function ProductCategoriesGrid() {
  return (
    <section className="bg-white py-16 md:py-24 border-t border-warm-border">
      <div className="container mx-auto max-w-7xl px-6 sm:px-10">

        {/* Header */}
        <FadeIn direction="up" duration={700} bounce={false}>
          <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-3 mb-3">
                <div className="h-px w-10 bg-brand-green" />
                <span className="text-brand-green text-[10px] font-bold tracking-[0.25em] uppercase">
                  0{CATEGORIES.length} Danh Mục Chính
                </span>
              </div>
              <h2 className="font-heading font-black text-ink leading-[1.05]" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 3rem)' }}>
                Dòng Sản Phẩm <span className="text-brand-green">Chính</span>
              </h2>
            </div>
            <Link
              href="/san-pham"
              className="inline-flex items-center gap-2 text-warm-muted font-semibold text-sm hover:text-brand-green transition-colors self-start sm:self-end whitespace-nowrap"
            >
              Xem tất cả <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeIn>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">

          {/* Feature card — large */}
          <FadeIn direction="up" delay={80} bounce={false} className="sm:row-span-2 flex flex-col">
            <Link
              href={`/san-pham?category=${CATEGORIES[0].slug}`}
              className="group bg-white border border-warm-border hover:border-brand-green hover:shadow-[0_16px_48px_rgba(0,0,0,0.10)] transition-all duration-300 overflow-hidden flex flex-col flex-1 block"
            >
              <div className="relative overflow-hidden flex-1 min-h-[240px]">
                <Image
                  src={CATEGORIES[0].image}
                  alt={CATEGORIES[0].name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                {/* Number label */}
                <div className="absolute top-4 left-4 text-[10px] font-bold text-white/60 tracking-[0.2em]">01</div>
              </div>
              <div className="p-6 border-t border-warm-border">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-brand-green uppercase tracking-[0.2em] bg-brand-green/8 px-2.5 py-1">
                    {CATEGORIES[0].count} sản phẩm
                  </span>
                  <ArrowRight className="w-4 h-4 text-warm-muted group-hover:text-brand-green group-hover:translate-x-1 transition-all duration-200" />
                </div>
                <h3 className="font-heading font-black text-xl text-ink mb-2 group-hover:text-brand-green transition-colors">
                  {CATEGORIES[0].name}
                </h3>
                <p className="text-warm-muted text-sm leading-relaxed">
                  {CATEGORIES[0].desc}
                </p>
              </div>
            </Link>
          </FadeIn>

          {/* 4 smaller cards */}
          {CATEGORIES.slice(1).map((cat, i) => (
            <FadeIn key={cat.slug} direction="up" delay={160 + i * 70} bounce={false}>
              <Link
                href={`/san-pham?category=${cat.slug}`}
                className="group bg-white border border-warm-border hover:border-brand-green hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)] transition-all duration-300 overflow-hidden flex flex-col block h-full"
              >
                <div className="relative h-44 overflow-hidden">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />
                  <div className="absolute top-3 left-3 text-[9px] font-bold text-white/50 tracking-[0.2em]">
                    0{i + 2}
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1 border-t border-warm-border">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-[9px] font-bold text-brand-green uppercase tracking-[0.18em] bg-brand-green/8 px-2 py-0.5">
                      {cat.count} sản phẩm
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-warm-muted group-hover:text-brand-green group-hover:translate-x-0.5 transition-all duration-200 mt-0.5 shrink-0" />
                  </div>
                  <h3 className="font-heading font-bold text-[15px] text-ink mb-1.5 group-hover:text-brand-green transition-colors flex-1 leading-snug">
                    {cat.name}
                  </h3>
                  <p className="text-warm-muted text-xs leading-relaxed line-clamp-2">
                    {cat.desc}
                  </p>
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>

      </div>
    </section>
  );
}
