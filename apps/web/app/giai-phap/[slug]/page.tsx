import Image from 'next/image';
import Link from 'next/link';
import { Home, ChevronRight, CheckCircle2, Phone, MessageSquare } from 'lucide-react';
import { Metadata } from 'next';
import ProductCard from '../../components/ui/ProductCard';
import { getProducts } from '../../../lib/api/products';

type Props = {
  params: Promise<{ slug: string }>;
};

const SOLUTIONS: Record<string, {
  title: string;
  tag: string;
  tagColor: string;
  description: string;
  content: string;
  heroImage: string;
  categorySlug: string;
  keywords: string[];
  steps: { title: string; desc: string }[];
}> = {
  'cach-nhiet': {
    title: 'Cách Nhiệt & Chống Nóng',
    tag: 'Nhiệt học',
    tagColor: 'bg-amber-100 text-amber-700',
    description: 'Tối ưu thất thoát năng lượng cho hệ mái, vách, ống gió và khu vực cần giữ nhiệt ổn định. Giải pháp toàn diện cho nhà xưởng, nhà máy và công trình dân dụng.',
    heroImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop',
    categorySlug: 'cach-nhiet',
    keywords: ['Bông thủy tinh', 'Bông khoáng', 'Túi khí cách nhiệt', 'Xốp XPS', 'Tấm phản xạ nhiệt'],
    steps: [
      { title: 'Khảo sát hiện trạng', desc: 'Kỹ sư Remak khảo sát thực tế, đo đạc và đánh giá mức độ thất thoát nhiệt của công trình.' },
      { title: 'Tư vấn giải pháp', desc: 'Đề xuất cấu trúc vật liệu phù hợp theo tiêu chuẩn ASHRAE/TCVN, tính toán hệ số R-value đạt yêu cầu.' },
      { title: 'Bóc tách & Báo giá', desc: 'Lập bản bóc tách khối lượng chi tiết, báo giá từng hạng mục minh bạch theo m2 thi công.' },
      { title: 'Thi công & Nghiệm thu', desc: 'Đội thi công chuyên nghiệp lắp đặt đúng kỹ thuật, bàn giao có biên bản nghiệm thu nhiệt.' },
    ],
    content: `<h3>Tại sao cần cách nhiệt?</h3>
<p>Nhiệt độ cao làm tăng tải cho hệ thống điều hòa 30–50%, ảnh hưởng trực tiếp đến chi phí vận hành và tuổi thọ thiết bị. Vật liệu cách nhiệt đúng chuẩn giúp giảm nhiệt độ bề mặt mái từ 60°C xuống còn 28–32°C.</p>
<h3>Ứng dụng phổ biến</h3>
<ul>
<li>Mái tôn nhà xưởng, kho hàng</li>
<li>Mái bê tông tầng thượng</li>
<li>Vách ngăn phòng máy, phòng server</li>
<li>Ống gió điều hòa trung tâm</li>
</ul>`,
  },
  'cach-am': {
    title: 'Cách Âm Công Trình',
    tag: 'Âm học',
    tagColor: 'bg-slate-100 text-slate-700',
    description: 'Xử lý tiếng ồn, tiếng vang, rung và nhiễu âm cho không gian cần độ yên tĩnh cao. Ứng dụng cho văn phòng, chung cư, khách sạn và không gian thương mại.',
    heroImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=1200&auto=format&fit=crop',
    categorySlug: 'cach-am',
    keywords: ['Tấm tiêu âm', 'Mút xốp', 'Panel cách âm', 'Bông khoáng', 'Cao su non'],
    steps: [
      { title: 'Đo đạc âm học', desc: 'Sử dụng thiết bị đo mức ồn (dB) và thời gian âm vang (RT60) để đánh giá hiện trạng.' },
      { title: 'Thiết kế cấu trúc', desc: 'Thiết kế hệ vách, sàn, trần cách âm nhiều lớp đạt chỉ số STC/Rw theo yêu cầu.' },
      { title: 'Chọn vật liệu phù hợp', desc: 'Kết hợp vật liệu cản âm, hút âm và chống rung theo nguyên tắc Mass–Air–Mass.' },
      { title: 'Thi công & Kiểm tra', desc: 'Thi công theo bản vẽ kỹ thuật, kiểm tra sau nghiệm thu bằng thiết bị đo chuyên dụng.' },
    ],
    content: `<h3>Nguyên lý cách âm hiệu quả</h3>
<p>Cách âm đạt hiệu quả cao nhất khi kết hợp 3 lớp: <strong>Cản âm</strong> (khối lượng lớn), <strong>Hút âm</strong> (bông khoáng/mút) và <strong>Chống rung</strong> (cao su non/gioăng). Thiếu bất kỳ lớp nào sẽ giảm hiệu quả 40–60%.</p>
<h3>Ứng dụng phổ biến</h3>
<ul>
<li>Vách ngăn văn phòng, phòng họp</li>
<li>Sàn chung cư, khách sạn</li>
<li>Nhà máy, xưởng sản xuất</li>
<li>Phòng karaoke, quán bar, club</li>
</ul>`,
  },
  'bao-on': {
    title: 'Bảo Ôn Lạnh Công Nghiệp',
    tag: 'Lạnh',
    tagColor: 'bg-cyan-100 text-cyan-700',
    description: 'Giữ ổn định nhiệt độ cho kho lạnh, hệ thống lạnh công nghiệp và tuyến ống dẫn lạnh. Ngăn ngừa đọng sương, tiết kiệm năng lượng và kéo dài tuổi thọ hệ thống.',
    heroImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop',
    categorySlug: 'bao-on-lanh',
    keywords: ['Bảo ôn ống', 'Tấm foam', 'Lớp chống ngưng tụ', 'Cao su lưu hóa', 'Armaflex'],
    steps: [
      { title: 'Xác định hệ thống lạnh', desc: 'Khảo sát nhiệt độ vận hành, môi chất lạnh, kích thước ống và yêu cầu chống đọng sương.' },
      { title: 'Tính toán chiều dày bảo ôn', desc: 'Tính toán theo tiêu chuẩn ASHRAE 90.1, đảm bảo nhiệt độ bề mặt trên điểm sương.' },
      { title: 'Thi công lớp bảo ôn', desc: 'Thi công liên tục không gián đoạn, đặc biệt tại các mối nối và van để tránh cầu nhiệt.' },
      { title: 'Hoàn thiện & Bảo hành', desc: 'Bọc lớp vỏ bảo vệ nhôm/PVC, kiểm tra toàn tuyến và bảo hành 2 năm.' },
    ],
    content: `<h3>Tầm quan trọng của bảo ôn lạnh</h3>
<p>Ống lạnh không được bảo ôn đúng chuẩn gây thất thoát năng lượng 25–35%, đọng sương gây ăn mòn và nguy hiểm trơn trượt. Vật liệu bảo ôn đạt chuẩn giúp tiết kiệm chi phí điện năng đáng kể trong vòng đời 15–20 năm.</p>
<h3>Ứng dụng phổ biến</h3>
<ul>
<li>Kho lạnh thực phẩm, dược phẩm</li>
<li>Ống gas điều hòa trung tâm (VRF/Chiller)</li>
<li>Phòng server, phòng máy</li>
<li>Nhà máy chế biến thủy sản</li>
</ul>`,
  },
  'tieu-am': {
    title: 'Tiêu Âm Không Gian Đặc Biệt',
    tag: 'Đặc biệt',
    tagColor: 'bg-teal-100 text-teal-700',
    description: 'Các hạng mục yêu cầu tiêu chuẩn riêng như phòng thu âm, nhà hát, rạp chiếu phim, phòng máy chủ và cơ sở y tế.',
    heroImage: 'https://images.unsplash.com/photo-1598928636135-d146006ff4be?q=80&w=1200&auto=format&fit=crop',
    categorySlug: 'tieu-am',
    keywords: ['Thiết kế âm học', 'Thi công trọn gói', 'Kiểm tra nghiệm thu', 'Tiêu âm chuyên dụng'],
    steps: [
      { title: 'Phân tích yêu cầu âm học', desc: 'Thu thập yêu cầu kỹ thuật: RT60 mục tiêu, mức cách âm, tần số cần xử lý.' },
      { title: 'Thiết kế âm học chuyên sâu', desc: 'Sử dụng phần mềm mô phỏng EASE/ODEON để thiết kế tối ưu hình dạng phòng và vật liệu.' },
      { title: 'Thi công chuyên biệt', desc: 'Thi công theo từng lớp theo đúng bản vẽ kỹ thuật âm học với đội ngũ có chứng chỉ chuyên môn.' },
      { title: 'Đo đạc & Nghiệm thu', desc: 'Đo RT60, STI, mức áp âm theo tiêu chuẩn IEC/ISO sau hoàn thiện, bàn giao kết quả đo.' },
    ],
    content: `<h3>Tiêu chuẩn âm học cho từng không gian</h3>
<p>Phòng thu âm chuyên nghiệp cần RT60 &lt; 0.3s, trong khi phòng họp lý tưởng là 0.4–0.6s và rạp phim cần 0.5–0.8s. Thiết kế sai tiêu chuẩn dẫn đến âm thanh "chết" hoặc quá vang, không thể khắc phục sau khi thi công.</p>
<h3>Ứng dụng phổ biến</h3>
<ul>
<li>Phòng thu âm, phòng mixing</li>
<li>Rạp chiếu phim mini, home theater</li>
<li>Phòng karaoke VIP chuẩn kỹ thuật</li>
<li>Hội trường, nhà hát, sân khấu</li>
</ul>`,
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const sol = SOLUTIONS[slug];
  if (!sol) return { title: 'Giải pháp | Remak Việt Nam' };
  return {
    title: `${sol.title} | Giải pháp Remak Việt Nam`,
    description: sol.description,
    alternates: { canonical: `https://tieuam.com/giai-phap/${slug}` },
  };
}

export default async function SolutionDetailPage({ params }: Props) {
  const { slug } = await params;
  const sol = SOLUTIONS[slug];

  let relatedProducts: any[] = [];
  try {
    const result = await getProducts({
      category: sol?.categorySlug || slug,
      limit: 3,
      featured: true,
    });
    relatedProducts = result.data;
  } catch (e) {
    console.error('Failed to fetch solution products:', e);
  }

  if (!sol) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800 mb-4">Không tìm thấy giải pháp</h1>
          <Link href="/giai-phap" className="text-brand-green hover:underline">Quay lại danh sách giải pháp</Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8 font-medium">
          <Link href="/" className="hover:text-brand-green flex items-center gap-1"><Home className="w-4 h-4" /> Trang chủ</Link>
          <ChevronRight className="w-4 h-4" />
          <Link href="/giai-phap" className="hover:text-brand-green">Giải pháp</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-slate-800">{sol.title}</span>
        </nav>

        {/* Hero */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 mb-10">
          <div className="h-[280px] md:h-[380px] relative">
            <Image src={sol.heroImage} alt={sol.title} fill className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex items-end">
              <div className="p-8 md:p-12">
                <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider mb-4 shadow-lg ${sol.tagColor}`}>
                  {sol.tag}
                </span>
                <h1 className="text-3xl md:text-4xl font-bold text-white font-heading leading-tight max-w-3xl">
                  {sol.title}
                </h1>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-12">
            <p className="text-xl text-slate-700 leading-relaxed font-medium mb-10 border-l-4 border-brand-green pl-6">
              {sol.description}
            </p>

            {/* Quy trình */}
            <h2 className="text-2xl font-bold text-slate-900 mb-6 font-heading">Quy trình thực hiện</h2>
            <div className="grid sm:grid-cols-2 gap-4 mb-10">
              {sol.steps.map((step, i) => (
                <div key={i} className="flex gap-4 p-5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-8 h-8 bg-brand-green text-white rounded-full flex items-center justify-center font-black text-sm flex-shrink-0">{i + 1}</div>
                  <div>
                    <div className="font-bold text-slate-900 mb-1">{step.title}</div>
                    <div className="text-sm text-slate-600 leading-relaxed">{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="prose prose-lg prose-slate max-w-none prose-headings:font-heading prose-headings:text-slate-900 prose-a:text-brand-green prose-img:rounded-xl"
              dangerouslySetInnerHTML={{ __html: sol.content }} />

            {/* Keywords */}
            <div className="flex flex-wrap gap-2 mt-8">
              <span className="text-sm font-semibold text-slate-500 mr-2">Vật liệu liên quan:</span>
              {sol.keywords.map((kw, i) => (
                <Link key={i} href={`/san-pham?q=${encodeURIComponent(kw)}`}
                  className="px-3 py-1 bg-slate-100 hover:bg-brand-green/10 text-slate-600 hover:text-brand-green rounded-full text-xs font-medium transition-colors border border-slate-200 hover:border-brand-green/30">
                  {kw}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Sản phẩm liên quan */}
        {relatedProducts.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle2 className="w-7 h-7 text-brand-green" />
              <h2 className="text-2xl font-bold text-slate-900 font-heading">Vật liệu khuyên dùng cho giải pháp này</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <div className="text-center mt-6">
              <Link href={`/san-pham?category=${sol.categorySlug}`}
                className="inline-flex items-center gap-2 px-6 py-2.5 border border-brand-green text-brand-green rounded-full font-semibold hover:bg-brand-green hover:text-white transition-all text-sm">
                Xem tất cả sản phẩm {sol.title.toLowerCase()} →
              </Link>
            </div>
          </div>
        )}

        {/* CTA Tư vấn */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 lg:p-12">
          <h3 className="text-2xl font-bold text-slate-900 mb-2 font-heading flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-brand-orange" />
            Tư Vấn Kỹ Thuật Miễn Phí
          </h3>
          <p className="text-slate-600 mb-8 leading-relaxed">
            Đội ngũ kỹ sư Remak với hơn 10 năm kinh nghiệm sẵn sàng tư vấn, khảo sát thực tế và lập dự toán miễn phí cho công trình của bạn.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 mb-8 text-sm text-slate-700">
            {[
              { icon: '📐', text: 'Bóc tách khối lượng chính xác' },
              { icon: '💰', text: 'Báo giá minh bạch theo hạng mục' },
              { icon: '🏗️', text: 'Hỗ trợ thi công hoặc hướng dẫn kỹ thuật' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-2xl">{item.icon}</span>
                <span className="font-medium">{item.text}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <a href="https://zalo.me/84938993665" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#0068FF] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#0052cc] transition-colors shadow-sm">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none"><path d="M21 11.5C21 16.1944 16.9706 20 12 20C10.7962 20 9.64687 19.7821 8.59997 19.3871C8.2435 19.2526 7.85437 19.2559 7.49842 19.3957L4.69837 20.496C4.15064 20.7112 3.61461 20.1873 3.82098 19.6385L4.85816 16.8805C4.98687 16.5383 4.98184 16.1585 4.84478 15.8202C4.30561 14.4893 4 13.0287 4 11.5C4 6.80558 8.02944 3 13 3C17.9706 3 22 6.80558 22 11.5Z" fill="currentColor"/></svg>
              Gửi Bản Vẽ — Nhận Tư Vấn Qua Zalo
            </a>
            <Link href="/lien-he"
              className="inline-flex items-center gap-2 bg-brand-green text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-green-hover transition-colors shadow-sm">
              <Phone className="w-5 h-5" />
              Liên hệ Kỹ sư Tư vấn
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
