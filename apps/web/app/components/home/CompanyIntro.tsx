import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import FadeIn from '../ui/FadeIn';
import CountUp from '../ui/CountUp';

const METRICS = [
  { to: 10000, suffix: '+', label: 'Công trình đã thi công' },
  { to: 15,    suffix: '+', label: 'Năm kinh nghiệm' },
  { to: 63,    suffix: '',  label: 'Tỉnh thành giao hàng' },
  { to: 0,     suffix: '',  label: 'Hỗ trợ kỹ thuật', static: '24/7' },
];

const STRENGTHS = [
  'Sản xuất trực tiếp tại xưởng 10.000m² — kiểm soát chất lượng 100%',
  'Tồn kho lớn, giao hàng nội thành ngay trong ngày',
  'Giá nhà máy, không qua trung gian — chiết khấu cao cho đại lý',
  'Kỹ sư tư vấn miễn phí, hỗ trợ thiết kế và thi công trọn gói',
];

export default function CompanyIntro() {
  return (
    <section className="bg-cream-2 border-t border-warm-border">
      <div className="container mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 py-16 md:py-24">

          {/* Left — text + metrics */}
          <FadeIn direction="left" duration={800} bounce={false}>
            <div className="flex flex-col justify-center">
              <div className="inline-flex items-center gap-3 mb-5">
                <div className="h-px w-10 bg-brand-green" />
                <span className="text-[10px] font-bold text-brand-green tracking-[0.25em] uppercase">
                  Về Remak® Vietnam
                </span>
              </div>

              <h2 className="font-heading font-black text-ink leading-[1.05] mb-6" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 3rem)' }}>
                Đối Tác Tin Cậy<br />
                Trong Ngành{' '}
                <span className="text-brand-green">Vật Liệu<br />Xây Dựng</span>
              </h2>

              <p className="text-warm-muted text-[15px] leading-relaxed mb-8 max-w-lg">
                Hơn 15 năm nghiên cứu, sản xuất và phân phối vật liệu cách âm, cách nhiệt, chống cháy
                và bảo ôn. Giải pháp toàn diện cho công trình công nghiệp và dân dụng trên toàn quốc.
              </p>

              <ul className="space-y-2.5 mb-10">
                {STRENGTHS.map((s) => (
                  <li key={s} className="flex items-start gap-3 text-sm text-ink-2">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-green shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>

              {/* Animated metrics grid */}
              <div className="grid grid-cols-2 gap-px bg-warm-border border border-warm-border mb-10">
                {METRICS.map(({ to, suffix, label, static: stat }, i) => (
                  <div key={label} className="bg-cream-2 px-6 py-5">
                    <p className="font-black text-[1.9rem] text-brand-green leading-none mb-1">
                      {stat ? stat : <CountUp to={to} suffix={suffix} duration={1600 + i * 100} />}
                    </p>
                    <p className="text-warm-muted text-xs leading-snug">{label}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/giai-phap"
                  className="inline-flex items-center gap-2 border-2 border-brand-green text-brand-green font-bold px-7 py-3.5 text-xs uppercase tracking-widest hover:bg-brand-green hover:text-white transition-colors"
                >
                  Tìm Hiểu Thêm <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/lien-he"
                  className="inline-flex items-center gap-2 border-2 border-warm-border text-ink font-bold px-7 py-3.5 text-xs uppercase tracking-widest hover:border-brand-green hover:text-brand-green transition-colors"
                >
                  Nhận Báo Giá
                </Link>
              </div>
            </div>
          </FadeIn>

          {/* Right — image */}
          <FadeIn direction="right" duration={800} delay={150} bounce={false}>
            <div className="relative h-[380px] lg:h-full min-h-[420px] overflow-hidden bg-cream">
              <Image
                src="https://www.tieuam.com/images/slideshow/2021/03/26/slideshow_large/giai_phap_cach_am_banner_1616745454.jpg"
                alt="Xưởng sản xuất Remak Vietnam — diện tích 10.000m²"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-5 border border-brand-green/30 pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/85 to-transparent px-6 py-5">
                <p className="text-white font-bold text-sm">Xưởng sản xuất Remak® — Hà Nội</p>
                <p className="text-white/50 text-xs mt-0.5">Diện tích 10.000m² · ISO 9001:2015</p>
              </div>
            </div>
          </FadeIn>

        </div>
      </div>
    </section>
  );
}
