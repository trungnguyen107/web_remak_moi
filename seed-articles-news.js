/**
 * seed-articles-news.js
 * Thêm bài viết blog và tin tức mẫu vào database.
 * Chạy: node seed-articles-news.js
 */

const { PrismaClient } = require('./packages/database/generated-client');
const prisma = new PrismaClient({ log: ['error'] });

async function main() {
  console.log('Đang seed bài viết và tin tức mẫu...');

  // Tìm admin user
  const admin = await prisma.users.findFirst({ where: { email: 'admin@remak.vn' } });
  if (!admin) {
    console.error('Không tìm thấy admin@remak.vn — hãy chạy node seed-admin.js trước.');
    process.exit(1);
  }

  // ── Blog Categories ─────────────────────────────────────────────────────────
  const blogCats = await Promise.all([
    prisma.blog_categories.upsert({
      where: { slug: 'ky-thuat-cach-am' },
      update: {},
      create: { name: 'Kỹ thuật cách âm', slug: 'ky-thuat-cach-am', description: 'Hướng dẫn, kinh nghiệm thi công cách âm', display_order: 1, is_active: true },
    }),
    prisma.blog_categories.upsert({
      where: { slug: 'vat-lieu-cach-nhiet' },
      update: {},
      create: { name: 'Vật liệu cách nhiệt', slug: 'vat-lieu-cach-nhiet', description: 'Kiến thức về vật liệu cách nhiệt, bảo ôn', display_order: 2, is_active: true },
    }),
    prisma.blog_categories.upsert({
      where: { slug: 'thi-cong-thuc-te' },
      update: {},
      create: { name: 'Thi công thực tế', slug: 'thi-cong-thuc-te', description: 'Dự án và kinh nghiệm thi công thực tế', display_order: 3, is_active: true },
    }),
    prisma.blog_categories.upsert({
      where: { slug: 'tu-van-giai-phap' },
      update: {},
      create: { name: 'Tư vấn giải pháp', slug: 'tu-van-giai-phap', description: 'Tư vấn chọn vật liệu phù hợp từng công trình', display_order: 4, is_active: true },
    }),
  ]);

  const [catKyThuat, catCachNhiet, catThiCong, catTuVan] = blogCats;

  // ── Blog Posts ───────────────────────────────────────────────────────────────
  const blogPosts = [
    {
      title: 'Cách âm phòng ngủ chung cư: Giải pháp tối ưu chi phí 2026',
      slug: 'cach-am-phong-ngu-chung-cu-giai-phap-toi-uu',
      excerpt: 'Phòng ngủ chung cư bị ồn từ hàng xóm, tiếng bước chân, tiếng nói chuyện? Đây là giải pháp cách âm chi phí thấp nhất mà vẫn hiệu quả cao.',
      content: `<h2>Tại sao phòng ngủ chung cư bị ồn?</h2>
<p>Căn hộ chung cư thường được xây dựng với tường ngăn bằng gạch nhẹ mỏng (10cm) hoặc thạch cao. Những vật liệu này có khả năng cách âm rất kém, đặc biệt với tiếng ồn tần số thấp từ TV, tiếng nói chuyện, hay tiếng nhạc.</p>

<h2>Giải pháp cách âm phòng ngủ hiệu quả</h2>
<h3>1. Hệ vách ngăn cách âm kép</h3>
<p>Đây là giải pháp tốt nhất cho phòng ngủ chung cư. Cấu tạo từ ngoài vào trong:</p>
<ul>
  <li>Tường gạch/bê tông gốc</li>
  <li>Khung xương kẽm C75 cách 1-2cm so với tường</li>
  <li>Lớp bông khoáng Rockwool 50mm, 40-60kg/m³ nhồi kín khung</li>
  <li>Tấm thạch cao 12mm (1-2 lớp)</li>
</ul>
<p>Hệ này đạt Rw = 45-52 dB, giảm đáng kể tiếng ồn từ hàng xóm.</p>

<h3>2. Cách âm sàn tầng trên</h3>
<p>Tiếng bước chân từ tầng trên là loại ồn va chạm (impact noise) — khó xử lý nhất. Giải pháp là trải thảm dày, hoặc làm sàn nổi với lớp đệm cao su non chống rung.</p>

<h3>3. Xử lý khe hở cửa</h3>
<p>30% âm thanh lọt qua khe cửa. Dán ron cao su quanh cửa và lắp ngưỡng cửa tự động sẽ cải thiện đáng kể.</p>

<h2>Chi phí tham khảo</h2>
<p>Cho phòng ngủ 15m², tổng chi phí vật liệu và thi công dao động <strong>8-15 triệu đồng</strong> tùy mức độ xử lý.</p>`,
      category_id: catKyThuat.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-05-10'),
      featured_image_url: 'https://www.tieuam.com/images/products/2016/06/23/original/go-tieu-am-duc-lo_1_1_1466663983.jpg',
      meta_title: 'Cách Âm Phòng Ngủ Chung Cư: Giải Pháp Chi Phí Thấp 2026',
      meta_description: 'Hướng dẫn cách âm phòng ngủ chung cư hiệu quả với chi phí thấp. Dùng bông khoáng Rockwool, thạch cao và cao su chống rung.',
    },
    {
      title: 'Cách tính khối lượng bông khoáng Rockwool cho nhà xưởng',
      slug: 'cach-tinh-khoi-luong-bong-khoang-cho-nha-xuong',
      excerpt: 'Công thức tính diện tích và khối lượng bông khoáng cần dùng cho mái tôn, vách tường nhà xưởng công nghiệp.',
      content: `<h2>Công thức tính cơ bản</h2>
<p>Để tính khối lượng bông khoáng cần mua, bạn cần xác định:</p>
<ol>
  <li><strong>Tổng diện tích thi công</strong> (m²) = Chiều dài × Chiều rộng × Số mặt</li>
  <li><strong>Độ dày cần thiết</strong> (mm): Thông thường 50-100mm cho cách nhiệt, 50-80mm cho cách âm</li>
  <li><strong>Tỷ trọng phù hợp</strong>: Mái tôn dùng 24-40 kg/m³; vách ngăn dùng 60-80 kg/m³</li>
</ol>

<h2>Ví dụ thực tế</h2>
<p>Nhà xưởng 500m² (mái + 4 vách):</p>
<ul>
  <li>Mái: 500m² × bông 50mm = 500m² cuộn Glasswool</li>
  <li>Vách (cao 6m): 4 vách × 25m chiều dài × 6m = 600m²</li>
  <li>Tổng: 1.100m² vật liệu</li>
</ul>
<p>Với bông khoáng tỷ trọng 40kg/m³, dày 50mm: cần khoảng <strong>22 kiện (mỗi kiện ~0,288m³)</strong>.</p>

<h2>Lưu ý khi mua</h2>
<ul>
  <li>Luôn mua thêm 5-10% dự phòng cắt hao hụt</li>
  <li>Kiểm tra quy cách gói: 1 kiện thường = 10-14m² tùy dày/dày</li>
  <li>Hỏi kỹ nhà cung cấp về thông số kích thước 1 kiện</li>
</ul>`,
      category_id: catTuVan.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-05-20'),
      featured_image_url: 'https://www.tieuam.com/images/products/2021/05/24/original/bong-khoang-remak-1_1621852556.jpg',
      meta_title: 'Cách Tính Khối Lượng Bông Khoáng Rockwool Chính Xác',
      meta_description: 'Công thức tính diện tích và số lượng kiện bông khoáng Rockwool cần dùng cho mái tôn, vách tường nhà xưởng.',
    },
    {
      title: 'Xốp XPS và EPS: Khác nhau như thế nào? Ứng dụng nào phù hợp?',
      slug: 'xop-xps-va-eps-khac-nhau-nhu-the-nao',
      excerpt: 'So sánh chi tiết xốp XPS (Extruded Polystyrene) và EPS (Expanded Polystyrene) về độ bền, khả năng chịu ẩm và ứng dụng cụ thể.',
      content: `<h2>XPS — Extruded Polystyrene</h2>
<p>Xốp XPS được ép đùn dưới áp suất cao, tạo ra cấu trúc ô kín hoàn toàn. Đây là điểm khác biệt then chốt:</p>
<ul>
  <li><strong>Chống thấm tốt:</strong> Hệ số hút nước &lt; 0,3% thể tích — lý tưởng cho sàn lạnh, tường tiếp xúc đất</li>
  <li><strong>Độ bền nén cao:</strong> 200-500 kPa, chịu tải trọng sàn</li>
  <li><strong>Hệ số dẫn nhiệt:</strong> λ = 0,030-0,036 W/mK</li>
  <li><strong>Giá:</strong> Cao hơn EPS 30-50%</li>
</ul>

<h2>EPS — Expanded Polystyrene</h2>
<ul>
  <li>Cấu trúc ô hở một phần — dễ hút ẩm hơn XPS</li>
  <li>Nhẹ hơn, giá thành thấp hơn</li>
  <li>Hệ số dẫn nhiệt: λ = 0,036-0,040 W/mK (kém hơn XPS)</li>
  <li>Phù hợp: Cách nhiệt mái phẳng, vách sandwich nhà tiền chế</li>
</ul>

<h2>Khi nào dùng XPS, khi nào dùng EPS?</h2>
<table>
  <tr><th>Ứng dụng</th><th>Khuyến nghị</th></tr>
  <tr><td>Sàn kho lạnh, phòng lạnh</td><td>XPS</td></tr>
  <tr><td>Tường tiếp xúc đất ẩm</td><td>XPS</td></tr>
  <tr><td>Cách nhiệt mái bằng</td><td>EPS hoặc XPS</td></tr>
  <tr><td>Panel sandwich nhà tiền chế</td><td>EPS</td></tr>
  <tr><td>Trần giả cách nhiệt nhẹ</td><td>EPS</td></tr>
</table>`,
      category_id: catCachNhiet.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-05-28'),
      featured_image_url: 'https://www.tieuam.com/images/products/2021/04/18/original/cement-xps-thumb_1618748259.jpg',
      meta_title: 'XPS vs EPS: So Sánh Chi Tiết và Ứng Dụng Phù Hợp',
      meta_description: 'Phân biệt xốp XPS và EPS: cấu trúc, khả năng chống thấm, cách nhiệt, ứng dụng. Khi nào nên dùng XPS, khi nào dùng EPS?',
    },
    {
      title: 'Thi công cách nhiệt mái tôn nhà xưởng: 5 bước đơn giản',
      slug: 'thi-cong-cach-nhiet-mai-ton-nha-xuong',
      excerpt: 'Hướng dẫn chi tiết 5 bước thi công cách nhiệt mái tôn nhà xưởng bằng bông thủy tinh Glasswool, giúp giảm nhiệt độ trong xưởng xuống 5-8°C.',
      content: `<h2>Vì sao mái tôn gây nóng bức?</h2>
<p>Mái tôn hấp thụ nhiệt mặt trời rất nhanh. Vào trưa hè, nhiệt độ bề mặt tôn có thể lên đến 70-80°C, bức xạ nhiệt trực tiếp xuống không gian làm việc bên dưới.</p>

<h2>5 bước thi công cách nhiệt mái tôn</h2>
<h3>Bước 1: Chuẩn bị mặt bằng</h3>
<p>Vệ sinh bề mặt dưới mái tôn, kiểm tra kết cấu xà gồ, vít kẹp tôn. Đảm bảo không có nước đọng hay rỉ sét.</p>

<h3>Bước 2: Lắp đặt lưới inox/thép mạ kẽm</h3>
<p>Căng lưới thép bện mắt lưới 50×50mm dọc theo xà gồ để đỡ bông. Khoảng cách xà gồ lý tưởng là 1,2-1,5m.</p>

<h3>Bước 3: Trải bông Glasswool/Rockwool</h3>
<p>Đặt cuộn bông lên trên lưới, trải đều và chèn kín các điểm tiếp giáp. Độ dày khuyến nghị: <strong>50-75mm</strong> cho điều kiện khí hậu Việt Nam.</p>

<h3>Bước 4: Phủ màng bạc phản nhiệt (tùy chọn)</h3>
<p>Thêm lớp màng nhôm phản nhiệt bên trên bông giúp tăng hiệu quả cách nhiệt thêm 15-20%.</p>

<h3>Bước 5: Kiểm tra và nghiệm thu</h3>
<p>Kiểm tra toàn bộ bề mặt, đảm bảo không có khoảng hở. Đo nhiệt độ trước/sau để xác nhận hiệu quả.</p>

<h2>Kết quả đạt được</h2>
<p>Sau khi thi công đúng kỹ thuật, nhiệt độ trong xưởng có thể giảm <strong>5-10°C</strong>, tiết kiệm 25-40% chi phí điều hòa.</p>`,
      category_id: catThiCong.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-06-01'),
      featured_image_url: 'https://www.tieuam.com/images/products/2025/12/09/original/tham-thuy-tinh-ecr-chong-chay-1_1765272478.jpg',
      meta_title: 'Thi Công Cách Nhiệt Mái Tôn Nhà Xưởng: 5 Bước Chi Tiết',
      meta_description: '5 bước thi công cách nhiệt mái tôn nhà xưởng bằng bông Glasswool, giảm nhiệt độ 5-10°C, tiết kiệm 25-40% điện điều hòa.',
    },
    {
      title: 'Vật liệu tiêu âm cho phòng thu studio: Lựa chọn nào tốt nhất?',
      slug: 'vat-lieu-tieu-am-phong-thu-studio',
      excerpt: 'Tổng hợp các vật liệu tiêu âm phổ biến cho phòng thu âm studio: gỗ tiêu âm, mút mút trứng, tấm tiêu âm khung vải — ưu nhược điểm từng loại.',
      content: `<h2>Nguyên lý xử lý âm học phòng thu</h2>
<p>Phòng thu cần đạt 3 mục tiêu: <strong>Hấp thụ âm</strong> (giảm tiếng vang), <strong>Khuếch tán âm</strong> (tránh tần số cộng hưởng), và <strong>Cách âm</strong> (không lọt âm ra ngoài và ngược lại).</p>

<h2>1. Mút tiêu âm (Acoustic Foam)</h2>
<p>Loại phổ biến nhất, giá rẻ, dễ lắp đặt. Phù hợp phòng thu nghiệp dư, phòng podcast, phòng streamer.</p>
<ul>
  <li>NRC ~ 0,65-0,85 (hấp thụ tốt tần số trung và cao)</li>
  <li>Không hiệu quả với tần số thấp (&lt;200 Hz)</li>
  <li>Giá: 25.000-50.000 đ/tấm 50×50cm</li>
</ul>

<h2>2. Gỗ tiêu âm đục lỗ</h2>
<p>Tấm MDF đục lỗ âm học kết hợp bông khoáng phía sau. Hiệu quả cả tần số trung thấp và cao.</p>
<ul>
  <li>NRC ~ 0,75-0,90 khi kết hợp bông khoáng</li>
  <li>Thẩm mỹ cao, phù hợp phòng thu chuyên nghiệp</li>
  <li>Giá: 200.000-500.000 đ/tấm 60×120cm</li>
</ul>

<h2>3. Tấm tiêu âm khung vải (Fabric Wrapped Panel)</h2>
<p>Khung gỗ bọc vải âm học với lõi bông khoáng hoặc cotton. Phổ biến ở studio chuyên nghiệp.</p>
<ul>
  <li>NRC ~ 0,85-1,0 — hiệu quả toàn dải tần</li>
  <li>Tùy chỉnh màu sắc, kích thước linh hoạt</li>
  <li>Giá: 400.000-800.000 đ/m²</li>
</ul>

<h2>Gợi ý bố trí phòng thu 15m²</h2>
<ul>
  <li>2 góc tường: Bass trap (bẫy âm bass) bằng bông khoáng dày</li>
  <li>Tường đối diện micro: Gỗ tiêu âm hoặc tấm vải</li>
  <li>Trần: Tấm tiêu âm trung tâm (ceiling cloud)</li>
  <li>Tường bên: Kết hợp mút và tấm khuếch tán</li>
</ul>`,
      category_id: catKyThuat.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-06-05'),
      featured_image_url: 'https://www.tieuam.com/images/products/2016/06/23/original/thumb_mut_trung_tieu_am_1466664337.jpg',
      meta_title: 'Vật Liệu Tiêu Âm Phòng Thu Studio: Gỗ Đục Lỗ, Mút, Tấm Vải',
      meta_description: 'So sánh vật liệu tiêu âm phòng thu: mút acoustic foam, gỗ đục lỗ, tấm vải khung. Loại nào hiệu quả nhất cho từng nhu cầu?',
    },
    {
      title: 'Cao su non cách âm: Ứng dụng và cách thi công chống rung',
      slug: 'cao-su-non-cach-am-ung-dung-chong-rung',
      excerpt: 'Cao su non (rubber foam) là vật liệu chống rung, cách âm va chạm hàng đầu. Hướng dẫn ứng dụng cho sàn, máy móc, đường ống.',
      content: `<h2>Cao su non là gì?</h2>
<p>Cao su non (EPDM foam hoặc NBR foam) là tấm xốp cao su đàn hồi cao, chịu nhiệt, chống dầu mỡ. Khác với mút xốp thông thường, cao su non có mật độ cao hơn và độ bền cơ học tốt hơn nhiều.</p>

<h2>Ứng dụng chính</h2>
<h3>1. Đệm chân máy công nghiệp</h3>
<p>Đặt tấm cao su non dày 20-50mm dưới chân máy nén, máy bơm, máy phát điện để cách ly rung động truyền xuống sàn. Giảm đến 70% tiếng ồn rung.</p>

<h3>2. Sàn nổi chống ồn va chạm</h3>
<p>Trải tấm cao su non 5-10mm làm lớp đệm dưới sàn gỗ hoặc sàn epoxy. Hiệu quả giảm tiếng bước chân tầng trên.</p>

<h3>3. Bọc cách âm đường ống</h3>
<p>Cuốn cao su non quanh ống nước, ống gió để giảm tiếng ồn dòng chảy và chống đọng sương.</p>

<h2>Cách thi công tấm cao su non sàn</h2>
<ol>
  <li>Vệ sinh sạch mặt sàn gốc</li>
  <li>Trải tấm cao su, khổ 1m × cuộn, ghép mí sát nhau</li>
  <li>Dùng băng dính nhôm dán các mí nối</li>
  <li>Thi công sàn hoàn thiện bên trên</li>
</ol>
<p><strong>Lưu ý:</strong> Không dùng keo dán cứng — cao su non cần khả năng đàn hồi tự do để phát huy tác dụng chống rung.</p>`,
      category_id: catKyThuat.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-06-08'),
      featured_image_url: 'https://www.tieuam.com/images/products/2023/03/07/original/bang-soi-gom-ceramic-dan-dinh-cach-nhiet-chong-chay_5_1678184116.jpg',
      meta_title: 'Cao Su Non Cách Âm Chống Rung: Ứng Dụng và Cách Thi Công',
      meta_description: 'Hướng dẫn dùng cao su non cách âm chống rung cho máy móc, sàn nổi, đường ống. Giảm 70% tiếng ồn rung động hiệu quả.',
    },
    {
      title: 'Tiêu chuẩn cách âm TCVN và yêu cầu mức ồn cho nhà ở, công trình',
      slug: 'tieu-chuan-cach-am-tcvn-muc-on-nha-o',
      excerpt: 'Tổng hợp tiêu chuẩn Việt Nam (TCVN) về mức độ ồn cho phép trong nhà ở, văn phòng, trường học và yêu cầu cách âm tối thiểu.',
      content: `<h2>Tiêu chuẩn mức ồn tại Việt Nam</h2>
<p>Căn cứ <strong>QCVN 26:2010/BTNMT</strong> — Quy chuẩn kỹ thuật quốc gia về tiếng ồn:</p>
<table>
  <tr><th>Khu vực</th><th>Ngày (6h-21h)</th><th>Đêm (21h-6h)</th></tr>
  <tr><td>Khu dân cư, nhà ở</td><td>70 dB</td><td>55 dB</td></tr>
  <tr><td>Trường học, bệnh viện</td><td>55 dB</td><td>45 dB</td></tr>
  <tr><td>Thương mại, dịch vụ</td><td>75 dB</td><td>65 dB</td></tr>
  <tr><td>Khu công nghiệp</td><td>75 dB</td><td>70 dB</td></tr>
</table>

<h2>Yêu cầu cách âm tối thiểu theo TCVN 9385:2012</h2>
<p>Chỉ số cách âm Rw tối thiểu cho các cấu kiện:</p>
<ul>
  <li>Vách ngăn căn hộ liền kề: Rw ≥ 45 dB</li>
  <li>Sàn giữa các tầng: Rw ≥ 50 dB + tiêu chuẩn va chạm Lnw ≤ 63 dB</li>
  <li>Cửa đi, cửa sổ: Rw ≥ 30-35 dB</li>
</ul>

<h2>Ứng dụng thực tế</h2>
<p>Để đạt Rw = 45 dB cho vách ngăn, cần:</p>
<ul>
  <li>Vách gạch đặc dày 200mm: đạt ~48 dB</li>
  <li>Vách thạch cao đôi + bông khoáng: đạt 45-52 dB</li>
  <li>Vách gạch 100mm đơn thuần: chỉ đạt ~38 dB — KHÔNG ĐẠT</li>
</ul>`,
      category_id: catTuVan.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-06-09'),
      featured_image_url: 'https://www.tieuam.com/images/products/2021/05/24/original/bong-khoang-remak-1_1621852556.jpg',
      meta_title: 'Tiêu Chuẩn Cách Âm TCVN: Mức Ồn Cho Phép Nhà Ở 2026',
      meta_description: 'Tổng hợp QCVN 26:2010 và TCVN 9385:2012 về mức ồn cho phép và yêu cầu cách âm tối thiểu cho nhà ở, văn phòng, trường học.',
    },
  ];

  let blogCount = 0;
  for (const post of blogPosts) {
    await prisma.blog_posts.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
    blogCount++;
    process.stdout.write('.');
  }

  // ── News Categories ──────────────────────────────────────────────────────────
  const newsCats = await Promise.all([
    prisma.news_categories.upsert({
      where: { slug: 'tin-cong-ty' },
      update: {},
      create: { name: 'Tin công ty', slug: 'tin-cong-ty', description: 'Tin tức, sự kiện từ Remak Vietnam', display_order: 1, is_active: true },
    }),
    prisma.news_categories.upsert({
      where: { slug: 'thi-truong-vat-lieu' },
      update: {},
      create: { name: 'Thị trường vật liệu', slug: 'thi-truong-vat-lieu', description: 'Giá cả, xu hướng thị trường vật liệu xây dựng', display_order: 2, is_active: true },
    }),
    prisma.news_categories.upsert({
      where: { slug: 'chinh-sach-phap-luat' },
      update: {},
      create: { name: 'Chính sách - Pháp luật', slug: 'chinh-sach-phap-luat', description: 'Quy chuẩn, tiêu chuẩn và chính sách mới', display_order: 3, is_active: true },
    }),
  ]);

  const [catCongTy, catThiTruong, catChinhSach] = newsCats;

  // ── News Articles ─────────────────────────────────────────────────────────────
  const newsArticles = [
    {
      title: 'Remak ra mắt dòng sản phẩm Rockwool Ultra High Density 120kg/m³',
      slug: 'remak-ra-mat-rockwool-ultra-high-density-120kg',
      excerpt: 'Tháng 6/2026, Remak chính thức phân phối bông khoáng Rockwool Ultra High Density 120kg/m³ dành riêng cho công trình yêu cầu chống cháy cấp cao nhất.',
      content: `<p>Remak Vietnam vừa chính thức đưa vào danh mục sản phẩm dòng <strong>Rockwool Ultra High Density 120kg/m³</strong> — phiên bản mật độ cao nhất hiện có trên thị trường Việt Nam.</p>
<h2>Thông số kỹ thuật</h2>
<ul>
  <li>Tỷ trọng: 120 kg/m³</li>
  <li>Chịu nhiệt: 1.000°C</li>
  <li>Cách âm Rw: 52-58 dB (tường đôi)</li>
  <li>Chống cháy: Cấp A1 (không cháy)</li>
</ul>
<h2>Ứng dụng mục tiêu</h2>
<p>Sản phẩm phù hợp cho: vách ngăn phòng máy chủ, buồng kỹ thuật nhà máy điện, vách bảo vệ két sắt, phòng an toàn.</p>
<p>Đặt mẫu tư vấn miễn phí: <strong>0936.106.338</strong> hoặc email kythuat@remak.vn</p>`,
      category_id: catCongTy.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-06-10'),
      is_featured: true,
      featured_image_url: 'https://www.tieuam.com/images/products/2021/05/24/original/bong-khoang-remak-1_1621852556.jpg',
      meta_title: 'Remak Ra Mắt Rockwool 120kg/m³ Ultra High Density',
      meta_description: 'Remak phân phối bông khoáng Rockwool 120kg/m³ cao nhất thị trường. Chịu 1000°C, cách âm 52-58 dB, chống cháy A1.',
    },
    {
      title: 'Giá bông khoáng Rockwool tháng 6/2026: Cập nhật mới nhất từ nhà máy',
      slug: 'gia-bong-khoang-rockwool-thang-6-2026',
      excerpt: 'Bảng giá bông khoáng Rockwool, bông thủy tinh Glasswool cập nhật tháng 6/2026 tại Remak Vietnam — giá sỉ cho đại lý và nhà thầu.',
      content: `<p>Dưới đây là bảng giá vật liệu cách âm cách nhiệt cập nhật tháng 6/2026 tại Remak Vietnam. Giá có thể thay đổi theo thị trường, vui lòng liên hệ để xác nhận trước khi đặt hàng.</p>
<h2>Bông khoáng Rockwool</h2>
<table>
  <tr><th>Sản phẩm</th><th>Quy cách</th><th>Giá sỉ/kiện</th></tr>
  <tr><td>Rockwool 40kg/m³ dày 50mm</td><td>1 kiện ~4m²</td><td>340.000 đ</td></tr>
  <tr><td>Rockwool 60kg/m³ dày 50mm</td><td>1 kiện ~3m²</td><td>420.000 đ</td></tr>
  <tr><td>Rockwool 80kg/m³ dày 50mm</td><td>1 kiện ~2,5m²</td><td>500.000 đ</td></tr>
</table>
<h2>Bông thủy tinh Glasswool</h2>
<table>
  <tr><th>Sản phẩm</th><th>Quy cách</th><th>Giá sỉ/cuộn</th></tr>
  <tr><td>Glasswool 10kg/m³ dày 50mm</td><td>1 cuộn 14m²</td><td>350.000 đ</td></tr>
  <tr><td>Glasswool có bạc 14kg/m³</td><td>1 cuộn 12m²</td><td>420.000 đ</td></tr>
</table>
<p><em>* Giá trên chưa bao gồm VAT. Chiết khấu thêm 5-10% cho đơn hàng trên 50 triệu.</em></p>`,
      category_id: catThiTruong.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-06-08'),
      is_featured: true,
      featured_image_url: 'https://www.tieuam.com/images/products/2021/05/24/original/bong-khoang-remak-1_1621852556.jpg',
      meta_title: 'Giá Bông Khoáng Rockwool Tháng 6/2026 | Bảng Giá Mới Nhất',
      meta_description: 'Bảng giá bông khoáng Rockwool, Glasswool cập nhật tháng 6/2026. Giá sỉ tốt nhất cho đại lý, nhà thầu, nhà xưởng.',
    },
    {
      title: 'Quy chuẩn PCCC mới 2026: Yêu cầu vật liệu chống cháy trong nhà máy',
      slug: 'quy-chuan-pccc-moi-2026-vat-lieu-chong-chay',
      excerpt: 'Nghị định 136/2020/NĐ-CP và Thông tư 149 sửa đổi 2025 có hiệu lực từ 1/1/2026 đặt ra yêu cầu mới về vật liệu chống cháy trong công trình công nghiệp.',
      content: `<h2>Điểm mới trong quy định PCCC 2026</h2>
<p>Thông tư 149/2025/TT-BCA (có hiệu lực 1/1/2026) bổ sung yêu cầu quan trọng cho công trình công nghiệp:</p>
<ul>
  <li>Nhà xưởng &gt; 1.000m² bắt buộc vách ngăn cháy đạt tối thiểu <strong>REI 60</strong></li>
  <li>Kho hàng dễ cháy: phân khoang &lt; 2.000m² bằng vách REI 90</li>
  <li>Ống kỹ thuật xuyên vách ngăn cháy phải có van chặn lửa hoặc băng bịt cháy</li>
</ul>
<h2>Vật liệu đạt chuẩn REI 60/90</h2>
<p>Để đạt chứng nhận REI 60 (chịu lửa 60 phút), vách ngăn phải dùng:</p>
<ul>
  <li>Panel tôn lõi Rockwool ≥ 80kg/m³, dày ≥ 50mm</li>
  <li>Hoặc tường thạch cao chuyên cháy + bông khoáng dày ≥ 100mm</li>
  <li>Chứng nhận thử nghiệm từ Viện KHCN Xây dựng hoặc tương đương</li>
</ul>
<h2>Lưu ý cho doanh nghiệp</h2>
<p>Công trình xây dựng mới từ 1/1/2026 phải tuân thủ đầy đủ. Công trình cũ được gia hạn đến 31/12/2027 để nâng cấp.</p>`,
      category_id: catChinhSach.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-06-05'),
      is_featured: false,
      featured_image_url: 'https://www.tieuam.com/images/products/2021/12/31/original/tam-chong-chay-remak-fireoff-mgo-magie-oxide-board-10_1640942062.jpg',
      meta_title: 'Quy Chuẩn PCCC 2026: Yêu Cầu Mới Về Vật Liệu Chống Cháy',
      meta_description: 'Thông tư 149/2025 hiệu lực 1/1/2026 yêu cầu vách ngăn REI 60/90 cho nhà xưởng. Vật liệu chống cháy đáp ứng tiêu chuẩn mới.',
    },
    {
      title: 'Remak tham dự Vietnam Build 2026 — Triển lãm quốc tế xây dựng tại TP.HCM',
      slug: 'remak-tham-du-vietnam-build-2026',
      excerpt: 'Remak Vietnam sẽ tham dự Vietnam Build 2026 tại SECC TP.HCM từ 18-21/9/2026. Khách tham quan được tư vấn miễn phí và nhận catalogue toàn bộ sản phẩm.',
      content: `<p>Remak Vietnam chính thức xác nhận tham gia <strong>Vietnam Build 2026</strong> — triển lãm quốc tế về vật liệu xây dựng, thiết bị và nội thất lớn nhất miền Nam Việt Nam.</p>
<h2>Thông tin sự kiện</h2>
<ul>
  <li><strong>Thời gian:</strong> 18-21 tháng 9 năm 2026</li>
  <li><strong>Địa điểm:</strong> SECC — 799 Nguyễn Văn Linh, Quận 7, TP.HCM</li>
  <li><strong>Gian hàng Remak:</strong> Hall B, Booth B203</li>
</ul>
<h2>Điểm nổi bật tại gian hàng Remak</h2>
<ul>
  <li>Triển lãm thực tế hệ vách cách âm cắt ngang (cut section)</li>
  <li>Demo máy đo mức ồn và hiệu quả cách âm trực tiếp</li>
  <li>Tư vấn kỹ thuật 1-1 với Kỹ sư chuyên ngành</li>
  <li>Ra mắt catalog 2026-2027 và bảng giá mới nhất</li>
</ul>
<h2>Đăng ký tham quan miễn phí</h2>
<p>Khách hàng doanh nghiệp, nhà thầu, thiết kế đăng ký trước để nhận vé ưu tiên và quà tặng đặc biệt. Liên hệ: 0936.106.338 hoặc email sales@remak.vn</p>`,
      category_id: catCongTy.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-06-03'),
      is_featured: true,
      featured_image_url: 'https://www.tieuam.com/images/products/2021/04/18/original/cement-xps-thumb_1618748259.jpg',
      meta_title: 'Remak Tham Dự Vietnam Build 2026 | Gian Hàng B203',
      meta_description: 'Remak Vietnam tham dự Vietnam Build 2026 tại SECC TP.HCM, 18-21/9. Tư vấn miễn phí, demo sản phẩm, nhận catalogue 2026.',
    },
    {
      title: 'Xu hướng vật liệu xây dựng xanh 2026: Cơ hội cho ngành cách âm cách nhiệt',
      slug: 'xu-huong-vat-lieu-xanh-2026-nganh-cach-am',
      excerpt: 'Thị trường vật liệu xây dựng xanh toàn cầu dự kiến đạt 573 tỷ USD năm 2027. Phân tích cơ hội và thách thức cho ngành cách âm cách nhiệt tại Việt Nam.',
      content: `<h2>Thị trường vật liệu xanh toàn cầu</h2>
<p>Theo báo cáo Grand View Research, thị trường vật liệu xây dựng xanh toàn cầu đạt <strong>573 tỷ USD năm 2027</strong>, tăng trưởng CAGR 11,3% từ 2022-2027. Châu Á - Thái Bình Dương là khu vực tăng trưởng nhanh nhất.</p>
<h2>Cơ hội cho ngành cách âm - cách nhiệt Việt Nam</h2>
<p>Các xu hướng thúc đẩy nhu cầu vật liệu cách âm - cách nhiệt:</p>
<ul>
  <li><strong>Green Building:</strong> Chứng nhận LOTUS, LEED yêu cầu hiệu quả năng lượng — thúc đẩy cách nhiệt tốt hơn</li>
  <li><strong>Net Zero 2050:</strong> Cam kết của Việt Nam buộc ngành xây dựng phải giảm năng lượng sử dụng</li>
  <li><strong>FDI vào công nghiệp:</strong> Các nhà máy Samsung, LG, Intel liên tục mở rộng — nhu cầu vật liệu chống cháy, cách nhiệt kho lạnh tăng mạnh</li>
</ul>
<h2>Thách thức</h2>
<ul>
  <li>Sản phẩm Trung Quốc giá thấp cạnh tranh về giá</li>
  <li>Nhận thức thị trường còn thấp — nhiều chủ đầu tư chưa hiểu rõ sự khác biệt chất lượng</li>
  <li>Thiếu kỹ sư tư vấn chuyên sâu về âm học</li>
</ul>`,
      category_id: catThiTruong.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-05-30'),
      is_featured: false,
      featured_image_url: 'https://www.tieuam.com/images/products/2023/03/07/original/bang-soi-gom-ceramic-dan-dinh-cach-nhiet-chong-chay_5_1678184116.jpg',
      meta_title: 'Xu Hướng Vật Liệu Xanh 2026: Cơ Hội Ngành Cách Âm Việt Nam',
      meta_description: 'Phân tích thị trường vật liệu xây dựng xanh 2026. Cơ hội tăng trưởng ngành cách âm cách nhiệt tại Việt Nam trong bối cảnh Net Zero 2050.',
    },
    {
      title: 'Dự án cách âm nhà máy điện tử 50.000m² tại Bắc Ninh hoàn thành',
      slug: 'du-an-cach-am-nha-may-dien-tu-bac-ninh',
      excerpt: 'Remak vừa hoàn thành dự án cách âm cách nhiệt toàn bộ nhà máy sản xuất điện tử 50.000m² tại KCN Quế Võ, Bắc Ninh với 12.000m² bông khoáng Rockwool.',
      content: `<h2>Thông tin dự án</h2>
<ul>
  <li><strong>Chủ đầu tư:</strong> Tập đoàn điện tử hàng đầu Hàn Quốc (bảo mật theo yêu cầu khách hàng)</li>
  <li><strong>Địa điểm:</strong> KCN Quế Võ, Bắc Ninh</li>
  <li><strong>Diện tích thi công:</strong> 50.000 m² nhà xưởng</li>
  <li><strong>Thời gian:</strong> Tháng 11/2025 – Tháng 5/2026</li>
  <li><strong>Đơn vị thi công:</strong> Remak Engineering + Nhà thầu M&E địa phương</li>
</ul>
<h2>Hạng mục thực hiện</h2>
<table>
  <tr><th>Hạng mục</th><th>Vật liệu</th><th>Khối lượng</th></tr>
  <tr><td>Cách nhiệt mái tôn</td><td>Glasswool 14kg/m³ dày 75mm</td><td>35.000 m²</td></tr>
  <tr><td>Cách âm vách ngăn phòng máy</td><td>Rockwool 80kg/m³ + thạch cao</td><td>8.000 m²</td></tr>
  <tr><td>Bảo ôn đường ống hơi nóng</td><td>Ống bông khoáng bạc Ø20-Ø150</td><td>2.400 m dài</td></tr>
  <tr><td>Vách ngăn cháy REI60</td><td>Panel Rockwool 100kg/m³</td><td>1.200 m²</td></tr>
</table>
<h2>Kết quả kiểm tra nghiệm thu</h2>
<p>Nhiệt độ trong xưởng giảm trung bình <strong>8°C</strong> so với trước khi thi công. Tiếng ồn máy móc giảm từ 82 dB xuống 65 dB tại vách ngăn phòng điều khiển.</p>`,
      category_id: catCongTy.id,
      author_id: admin.id,
      status: 'published',
      published_at: new Date('2026-05-25'),
      is_featured: false,
      featured_image_url: 'https://www.tieuam.com/images/products/2021/12/31/original/tam-chong-chay-remak-fireoff-mgo-magie-oxide-board-10_1640942062.jpg',
      meta_title: 'Dự Án Cách Âm Nhà Máy 50.000m² Bắc Ninh | Remak',
      meta_description: 'Remak hoàn thành cách âm nhà máy điện tử 50.000m² tại KCN Quế Võ Bắc Ninh. Giảm 8°C nhiệt độ, giảm 17dB tiếng ồn máy móc.',
    },
  ];

  let newsCount = 0;
  for (const article of newsArticles) {
    await prisma.news_articles.upsert({
      where: { slug: article.slug },
      update: {},
      create: article,
    });
    newsCount++;
    process.stdout.write('.');
  }

  console.log('\n');
  console.log('✓ Seed hoàn thành!');
  console.log(`  - 4 blog categories`);
  console.log(`  - ${blogCount} blog posts mới`);
  console.log(`  - 3 news categories`);
  console.log(`  - ${newsCount} news articles`);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
