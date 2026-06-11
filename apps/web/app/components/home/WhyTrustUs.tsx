import { Award, ShieldCheck, Warehouse, Package2, Truck, Headphones } from 'lucide-react';
import FadeIn from '../ui/FadeIn';
import CountUp from '../ui/CountUp';

const REASONS = [
  { Icon: Award,       num: 15,    suffix: '+',   title: '15 Năm Kinh Nghiệm',  desc: 'Tiên phong nghiên cứu, sản xuất và phân phối vật liệu âm học, nhiệt học tại Việt Nam' },
  { Icon: ShieldCheck, num: 0,     suffix: '',    title: 'Chứng Nhận Quốc Tế',  desc: 'Đạt chứng nhận ISO 9001:2015 và tiêu chuẩn ASTM, EN về vật liệu xây dựng', static: 'ISO' },
  { Icon: Warehouse,   num: 10000, suffix: 'm²',  title: 'Kho Bãi 10.000m²',    desc: 'Kho hàng lớn tại Hà Nội — tồn kho đủ loại, giao hàng nhanh toàn quốc' },
  { Icon: Package2,    num: 0,     suffix: '',    title: 'Giải Pháp Trọn Gói',   desc: 'Tư vấn, thiết kế, cung cấp vật liệu và hỗ trợ thi công từ A đến Z', static: 'A–Z' },
  { Icon: Truck,       num: 63,    suffix: '',    title: 'Giao Hàng Toàn Quốc',  desc: 'Nội thành giao trong ngày — 63 tỉnh thành trong 1 đến 3 ngày làm việc' },
  { Icon: Headphones,  num: 0,     suffix: '',    title: 'Hỗ Trợ Kỹ Thuật',     desc: 'Đội ngũ kỹ sư sẵn sàng tư vấn và giải đáp mọi thắc mắc bất kỳ lúc nào', static: '24/7' },
];

export default function WhyTrustUs() {
  return (
    <section className="bg-ink py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-6 sm:px-10">

        {/* Header */}
        <FadeIn direction="up" duration={700} bounce={false}>
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-3 mb-3">
                <div className="h-px w-10 bg-brand-green" />
                <span className="text-brand-green text-[10px] font-bold tracking-[0.25em] uppercase">
                  Tại Sao Chọn Remak
                </span>
              </div>
              <h2 className="font-heading font-black text-white leading-[1.05]" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 3rem)' }}>
                Cam Kết Chất Lượng &{' '}
                <span className="text-brand-green">Dịch Vụ Tốt Nhất</span>
              </h2>
            </div>
            <p className="text-warm-muted text-sm max-w-xs leading-relaxed hidden md:block">
              Mỗi sản phẩm trải qua kiểm định nghiêm ngặt trước khi đến tay khách hàng
            </p>
          </div>
        </FadeIn>

        {/* 6-box grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5">
          {REASONS.map(({ Icon, num, suffix, title, desc, static: stat }, i) => (
            <FadeIn
              key={title}
              direction="up"
              delay={i * 75}
              duration={650}
              bounce
            >
              <div className="group bg-ink p-8 hover:bg-ink-2 transition-colors duration-300 cursor-default h-full">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-12 h-12 border border-brand-green/30 group-hover:border-brand-green group-hover:bg-brand-green/10 flex items-center justify-center transition-all duration-300 shrink-0">
                    <Icon className="w-5 h-5 text-brand-green" />
                  </div>
                  <span className="font-black text-2xl text-white/10 group-hover:text-brand-green/30 transition-colors font-heading leading-none select-none">
                    {stat ? stat : <CountUp to={num} suffix={suffix} duration={1400 + i * 80} />}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-white text-[15px] mb-2 group-hover:text-brand-green transition-colors">
                  {title}
                </h3>
                <p className="text-warm-muted text-sm leading-relaxed">{desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>

      </div>
    </section>
  );
}
