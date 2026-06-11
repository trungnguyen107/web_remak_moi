import Link from 'next/link';
import { ArrowRight, VolumeX, Activity, Sparkles, Box } from 'lucide-react';

export const metadata = {
  title: 'Giải pháp | Remak Việt Nam',
  description: 'Các giải pháp tiêu âm, cách âm, cách nhiệt, bảo ôn chuyên nghiệp từ Remak.',
};

const SOLUTIONS = [
  {
    slug: 'cach-am',
    title: 'Giải pháp Cách Âm',
    description: 'Giảm tiếng ồn từ bên ngoài, ngăn chặn âm thanh truyền qua tường, sàn và trần. Phù hợp cho văn phòng, nhà ở, studio, khách sạn.',
    keywords: ['Bông khoáng', 'Mút xốp', 'Cao su non'],
    tagColor: 'text-slate-600 bg-slate-50 border-slate-200',
  },
  {
    slug: 'tieu-am',
    title: 'Giải pháp Tiêu Âm',
    description: 'Kiểm soát tiếng vang và cộng hưởng âm trong không gian. Chuyên thiết kế và thi công phòng thu, rạp chiếu phim, hội trường.',
    keywords: ['Mút xốp', 'Mút trứng', 'Gỗ tiêu âm'],
    tagColor: 'text-teal-600 bg-teal-50 border-teal-100',
  },
  {
    slug: 'cach-nhiet',
    title: 'Giải pháp Cách Nhiệt',
    description: 'Cách nhiệt mái tôn, tường, sàn — giảm nhiệt độ, tiết kiệm điện lạnh. Vật liệu cao cấp đạt chuẩn QCVN, chống cháy lan.',
    keywords: ['Bông thủy tinh', 'Xốp XPS', 'Panel EPS'],
    tagColor: 'text-amber-600 bg-amber-50 border-amber-100',
  },
  {
    slug: 'bao-on',
    title: 'Giải pháp Bảo Ôn Lạnh',
    description: 'Bảo ôn đường ống lạnh, hệ thống kho lạnh, điều hòa công nghiệp. Chống đọng sương, duy trì nhiệt độ ổn định, kéo dài tuổi thọ thiết bị.',
    keywords: ['Ống bảo ôn', 'Cao su lưu hóa', 'PE Foam'],
    tagColor: 'text-cyan-600 bg-cyan-50 border-cyan-100',
  },
];

const ICONS: Record<string, React.ReactNode> = {
  'cach-am': <VolumeX className="w-8 h-8 text-blue-500" />,
  'tieu-am': <Activity className="w-8 h-8 text-brand-green" />,
  'cach-nhiet': <Sparkles className="w-8 h-8 text-orange-500" />,
  'bao-on': <Box className="w-8 h-8 text-cyan-500" />,
};

export default function SolutionsPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl font-bold text-slate-900 font-heading mb-6">Giải pháp của chúng tôi</h1>
          <p className="text-lg text-slate-600">
            Dựa trên kinh nghiệm hơn 10 năm trong ngành, Remak cung cấp các giải pháp toàn diện và chuyên sâu nhất
            để giải quyết triệt để các vấn đề về âm thanh và nhiệt độ cho công trình của bạn.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {SOLUTIONS.map((sol) => (
            <div
              key={sol.slug}
              className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm hover:shadow-lg transition-all hover:border-brand-green/30 h-full flex flex-col group"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-xs font-bold tracking-widest text-brand-green uppercase mb-2 block">GIẢI PHÁP</span>
                  <Link href={`/giai-phap/${sol.slug}`}>
                    <h3 className="text-2xl font-bold text-slate-900 hover:text-brand-green transition-colors">
                      {sol.title}
                    </h3>
                  </Link>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${sol.tagColor}`}>
                  {sol.title.replace('Giải pháp ', '')}
                </span>
              </div>

              <div className="mb-4">{ICONS[sol.slug]}</div>

              <p className="text-slate-600 mb-8 leading-relaxed flex-grow">{sol.description}</p>

              <div className="flex flex-wrap gap-2 mb-6">
                {sol.keywords.map((kw) => (
                  <Link
                    key={kw}
                    href={`/san-pham?q=${encodeURIComponent(kw)}`}
                    className="text-xs font-medium text-slate-600 px-4 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-brand-green hover:text-brand-green transition-colors"
                  >
                    {kw}
                  </Link>
                ))}
              </div>

              <div className="mt-auto pt-4 border-t border-slate-50">
                <Link
                  href={`/giai-phap/${sol.slug}`}
                  className="text-sm font-semibold text-brand-green inline-flex items-center hover:text-brand-green/80"
                >
                  Xem chi tiết giải pháp <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
