import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

const SOLUTIONS = [
  {
    title: 'Chống nóng mái tôn',
    desc: 'Giảm 5–8°C trong nhà mái hè. Phù hợp nhà xưởng, kho, nhà ở mái tôn.',
    price: 'Từ 89.000₫/m²',
    image: 'https://remak.vn/images/solutions/chong-nong-mai-ton.jpg',
    category: 'cach-nhiet',
  },
  {
    title: 'Lắp trần giả cách nhiệt',
    desc: 'Tạo khoảng đệm giữa mái và phòng, giảm lượng nhiệt đi trực tiếp vào không gian.',
    price: 'Từ 125.000₫/m²',
    image: 'https://remak.vn/images/solutions/tran-gia-cach-nhiet.jpg',
    category: 'cach-nhiet',
  },
  {
    title: 'Cách âm phòng thu, Studio',
    desc: 'Tiêu chuẩn NRC 0.95. Đảm bảo âm thanh trung thực không dội tiếng.',
    price: 'Giải pháp trọn gói',
    image: 'https://remak.vn/images/solutions/cach-am-studio.jpg',
    category: 'tieu-am',
  },
  {
    title: 'Xốp XPS lót sàn',
    desc: 'Giảm truyền nhiệt qua sàn, phù hợp sàn sân thượng hoặc sàn tầng áp mái.',
    price: 'Từ 65.000₫/m²',
    image: 'https://remak.vn/images/solutions/xop-xps-lot-san.jpg',
    category: 'cach-nhiet',
  }
];

export default function SolutionsSection({ texts }: { texts: any }) {
  return (
    <section className="py-24 bg-zinc-50 dark:bg-[#111]">
      <div className="container mx-auto px-6 max-w-[1400px]">
        <div className="mb-16 max-w-2xl">
          <h2 className="text-sm font-bold tracking-[0.2em] text-brand-green uppercase mb-3">
            {texts.consulting}
          </h2>
          <h3 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
            {texts.heading}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            {texts.desc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {SOLUTIONS.map((sol, i) => (
            <Link 
              key={i} 
              href={`/san-pham?category=${sol.category}`} 
              className="group flex flex-col sm:flex-row bg-white dark:bg-[#1a1a1a] overflow-hidden border border-slate-200 dark:border-white/10 hover:border-brand-green dark:hover:border-brand-green transition-all duration-300 hover:shadow-2xl"
            >
              <div className="w-full sm:w-[45%] h-56 sm:h-auto relative overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0">
                <Image
                  src={sol.image}
                  alt={sol.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
              </div>
              <div className="w-full md:w-1/2 p-6 flex flex-col h-full bg-white dark:bg-slate-800">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 mb-2">
                  {sol.category}
                </span>
                <h4 className="font-bold text-slate-900 dark:text-white text-lg mb-2 group-hover:text-emerald-600 transition-colors">
                  {sol.title}
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-sm line-clamp-2 mb-6">
                  {sol.desc}
                </p>
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-200 dark:border-white/10">
                  <span className="font-bold text-slate-900 dark:text-white text-sm">{sol.price}</span>
                  <span className="flex items-center text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300 group-hover:text-emerald-600 transition-colors">
                    {texts.details} <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
