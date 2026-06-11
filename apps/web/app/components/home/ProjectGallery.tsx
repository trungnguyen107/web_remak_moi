import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import FadeIn from '../ui/FadeIn';

const ITEMS = [
  { src: 'https://www.tieuam.com/images/slideshow/2021/03/26/slideshow_large/giai_phap_cach_am_banner_1616745454.jpg', label: 'Giải pháp cách âm công trình', wide: true },
  { src: 'https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg', label: 'Phòng thu âm chuyên nghiệp', wide: false },
  { src: 'https://www.tieuam.com/images/products/2021/04/18/resized/cement-xps-thumb_1618748259.jpg', label: 'Cách nhiệt kho lạnh', wide: false },
  { src: 'https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg', label: 'Xưởng sản xuất Rockwool', wide: false },
  { src: 'https://www.tieuam.com/images/products/2016/06/24/resized/mut-phang_thumb_1466732490.jpg', label: 'Foam tiêu âm thi công', wide: false },
  { src: 'https://www.tieuam.com/images/products/2021/04/18/resized/cement-xps-thumb_1618748259.jpg', label: 'Lắp đặt panel cách nhiệt', wide: true },
];

export default function ProjectGallery() {
  return (
    <section className="bg-cream-2 border-t border-warm-border py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-6 sm:px-10">

        {/* Header */}
        <FadeIn direction="up" duration={700} bounce={false}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-3 mb-3">
                <div className="h-px w-10 bg-brand-green" />
                <span className="text-brand-green text-[10px] font-bold tracking-[0.25em] uppercase">
                  Dự Án Tiêu Biểu
                </span>
              </div>
              <h2 className="font-heading font-black text-ink leading-[1.05]" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 3rem)' }}>
                Công Trình &{' '}
                <span className="text-brand-green">Nhà Máy</span>
              </h2>
            </div>
            <Link
              href="/giai-phap"
              className="inline-flex items-center gap-2 text-warm-muted font-semibold text-sm hover:text-brand-green transition-colors self-start sm:self-end whitespace-nowrap"
            >
              Xem tất cả dự án <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeIn>

        {/* Gallery grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {ITEMS.map((item, i) => (
            <FadeIn
              key={i}
              direction="scale"
              delay={i * 55}
              duration={600}
              bounce={false}
              className={item.wide ? 'col-span-2' : ''}
            >
              <div className="group relative overflow-hidden aspect-square bg-cream">
                <Image
                  src={item.src}
                  alt={item.label}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/60 transition-colors duration-300" />
                <div className="absolute inset-0 flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div>
                    <div className="h-[2px] w-6 bg-brand-green mb-2" />
                    <span className="text-white font-bold text-sm leading-tight">{item.label}</span>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* CTA strip */}
        <FadeIn direction="up" delay={300} duration={600} bounce={false}>
          <div className="mt-12 p-8 bg-ink flex flex-col sm:flex-row items-center justify-between gap-5">
            <div>
              <p className="text-white font-heading font-black text-xl mb-1">
                Bạn có dự án cần tư vấn vật liệu?
              </p>
              <p className="text-warm-muted text-sm">
                Kỹ sư Remak sẽ phân tích yêu cầu và báo giá chi tiết trong 24 giờ
              </p>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link
                href="/lien-he"
                className="bg-brand-green text-white font-bold px-6 py-3 text-xs uppercase tracking-widest hover:bg-brand-green-hover transition-colors"
              >
                Nhận Báo Giá
              </Link>
              <Link
                href="/giai-phap"
                className="border border-white/20 text-white font-bold px-6 py-3 text-xs uppercase tracking-widest hover:border-brand-green hover:text-brand-green transition-colors"
              >
                Xem Dự Án
              </Link>
            </div>
          </div>
        </FadeIn>

      </div>
    </section>
  );
}
