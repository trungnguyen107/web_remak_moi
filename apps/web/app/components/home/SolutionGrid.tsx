import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const SOLUTIONS = [
  {
    id: 'cach-am',
    title: 'Cách Âm',
    subtitle: 'Xử lý tiếng ồn, tiếng vang cho mọi không gian',
    slug: 'cach-am',
    image: 'https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg',
    badge: 'Âm học',
    color: 'from-slate-900/80',
  },
  {
    id: 'cach-nhiet',
    title: 'Cách Nhiệt',
    subtitle: 'Giảm nhiệt mái tôn, tiết kiệm điện năng',
    slug: 'cach-nhiet',
    image: 'https://www.tieuam.com/images/products/2021/04/18/resized/cement-xps-thumb_1618748259.jpg',
    badge: 'Nhiệt học',
    color: 'from-amber-900/80',
  },
  {
    id: 'tieu-am',
    title: 'Tiêu Âm',
    subtitle: 'Phòng thu, karaoke, hội trường chuyên nghiệp',
    slug: 'tieu-am',
    image: 'https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg',
    badge: 'Tiêu âm',
    color: 'from-green-900/80',
  },
  {
    id: 'bao-on',
    title: 'Bảo Ôn Lạnh',
    subtitle: 'Kho lạnh, ống lạnh công nghiệp, HVAC',
    slug: 'bao-on',
    image: 'https://www.tieuam.com/images/products/2016/06/24/resized/mut-phang_thumb_1466732490.jpg',
    badge: 'Bảo ôn',
    color: 'from-cyan-900/80',
  },
];

export default function SolutionGrid() {
  return (
    <section className="py-14 bg-slate-50 dark:bg-[#020617]">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Section header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-brand-green mb-1.5">Danh mục sản phẩm</p>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white font-heading leading-tight">
              Giải Pháp Toàn Diện
            </h2>
          </div>
          <Link href="/san-pham" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-brand-green hover:underline shrink-0">
            Tất cả sản phẩm <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4-column image cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {SOLUTIONS.map((sol) => (
            <Link
              key={sol.id}
              href={`/giai-phap/${sol.slug}`}
              className="group relative rounded-2xl overflow-hidden aspect-[3/4] sm:aspect-[4/5] lg:aspect-[3/4]"
            >
              {/* Background image */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url("${sol.image}")` }}
              />
              {/* Gradient overlay */}
              <div className={`absolute inset-0 bg-gradient-to-t ${sol.color} via-transparent to-transparent`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

              {/* Badge */}
              <div className="absolute top-3 left-3">
                <span className="text-[10px] font-black uppercase tracking-widest bg-white/15 backdrop-blur-sm border border-white/20 text-white px-2.5 py-1 rounded-full">
                  {sol.badge}
                </span>
              </div>

              {/* Bottom text */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-white font-black text-lg leading-tight mb-1 font-heading">
                  {sol.title}
                </h3>
                <p className="text-white/70 text-xs leading-relaxed line-clamp-2">
                  {sol.subtitle}
                </p>
                <div className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-white/90 group-hover:text-white group-hover:gap-2 transition-all">
                  Xem giải pháp <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
