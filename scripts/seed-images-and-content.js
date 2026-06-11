const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const p = new PrismaClient();
const ARTIFACT_DIR = 'C:\\Users\\Diepkt\\.gemini\\antigravity-ide\\brain\\1eaf4468-3dce-476a-b551-efd77d531778';
const UPLOADS_DIR = 'C:\\erpweb\\apps\\api\\uploads';

// Map product id → artifact image filename prefix
const PRODUCT_IMAGES = {
  1: 'rockwool_bong_khoang',
  2: 'melamine_foam_tieu_am',
  3: 'xps_cach_nhiet',
  4: 'panel_eps_sandwich',
  5: 'glasswool_bong_thuy_tinh',
  6: 'foam_pu_phun',
  7: 'tham_cao_su_non',
  8: 'tam_nhom_phan_xa',
};

// Updated product data with proper Vietnamese names
const PRODUCT_DATA = {
  1: {
    name: 'Bông Khoáng Cách Âm Rockwool 50mm',
    short_description: 'Bông khoáng cách âm & cách nhiệt cao cấp, NRC 0.95, chống cháy A1',
    meta_title: 'Bông Khoáng Cách Âm Rockwool 50mm | Remak Việt Nam',
    meta_description: 'Bông khoáng Rockwool 50mm – giải pháp cách âm, cách nhiệt vượt trội. Chỉ số NRC 0.95, không cháy (Class A1). Giao hàng toàn quốc.',
  },
  2: {
    name: 'Tấm Mút Xốp Tiêu Âm Melamine 40mm',
    short_description: 'Tấm tiêu âm Melamine cao cấp, nhẹ, không độc, hút âm hiệu quả',
    meta_title: 'Tấm Mút Xốp Tiêu Âm Melamine 40mm | Remak Việt Nam',
    meta_description: 'Tấm Melamine 40mm tiêu âm phòng thu, studio, văn phòng. Nhẹ, an toàn, hút âm xuất sắc. Đặt hàng ngay tại Remak.',
  },
  3: {
    name: 'Tấm XPS Cách Nhiệt Chống Thấm 50mm',
    short_description: 'Tấm XPS cách nhiệt, chống thấm, chịu nén cao dùng cho sàn & mái',
    meta_title: 'Tấm XPS Cách Nhiệt Chống Thấm 50mm | Remak Việt Nam',
    meta_description: 'Tấm XPS 50mm – cách nhiệt và chống thấm hiệu quả cho sàn, mái bằng, tường. Độ nén cao, bền vĩnh cửu.',
  },
  4: {
    name: 'Panel Cách Âm EPS Sandwich 60mm',
    short_description: 'Panel sandwich EPS lắp dựng nhanh, cách âm & cách nhiệt đồng thời',
    meta_title: 'Panel Cách Âm EPS Sandwich 60mm | Remak Việt Nam',
    meta_description: 'Panel EPS Sandwich 60mm – thi công nhanh, cách âm và cách nhiệt tốt. Phù hợp nhà xưởng, kho lạnh, văn phòng.',
  },
  5: {
    name: 'Bông Thủy Tinh Cách Âm Glasswool 30mm',
    short_description: 'Bông thủy tinh Glasswool 30mm nhẹ, giá tốt, cách âm cách nhiệt hiệu quả',
    meta_title: 'Bông Thủy Tinh Glasswool 30mm Cách Âm | Remak Việt Nam',
    meta_description: 'Bông thủy tinh Glasswool 30mm – vật liệu cách âm cách nhiệt phổ biến, giá thành hợp lý. Phù hợp trần thạch cao, vách ngăn.',
  },
  6: {
    name: 'Foam PU Phun Cách Nhiệt Mái Tôn',
    short_description: 'Foam PU phun cách nhiệt mái tôn, chống nóng hiệu quả, thi công nhanh',
    meta_title: 'Foam PU Phun Cách Nhiệt Mái Tôn | Remak Việt Nam',
    meta_description: 'Foam PU phun tại chỗ – giải pháp cách nhiệt mái tôn tốt nhất. Giảm nhiệt độ trong xưởng 10-15°C, chống thấm đồng thời.',
  },
  7: {
    name: 'Thảm Cao Su Non Cách Rung 5mm',
    short_description: 'Thảm cao su cách rung cho gym, studio, thiết bị công nghiệp',
    meta_title: 'Thảm Cao Su Non Cách Rung 5mm | Remak Việt Nam',
    meta_description: 'Thảm cao su cách rung 5mm – triệt tiêu rung động từ máy móc, thiết bị nặng. Dùng cho phòng gym, studio âm nhạc, nhà xưởng.',
  },
  8: {
    name: 'Tấm Nhôm Phản Xạ Nhiệt Radiant Barrier',
    short_description: 'Tấm nhôm phản xạ nhiệt dùng dưới mái tôn, tiết kiệm điện điều hòa',
    meta_title: 'Tấm Nhôm Phản Xạ Nhiệt Radiant Barrier | Remak Việt Nam',
    meta_description: 'Tấm nhôm Radiant Barrier phản xạ 97% nhiệt bức xạ mặt trời. Lắp dưới mái tôn, giảm nhiệt độ phòng, tiết kiệm điện hiệu quả.',
  },
};

// Blog posts with proper Vietnamese
const BLOG_POSTS = [
  {
    id: 1,
    title: 'Hướng dẫn chọn vật liệu cách âm cho phòng ngủ',
    excerpt: 'Phòng ngủ cần yên tĩnh để đảm bảo giấc ngủ chất lượng. Bài viết này hướng dẫn chi tiết cách chọn vật liệu cách âm phù hợp, từ bông khoáng, tấm tiêu âm đến panel sandwich, giúp bạn đưa ra quyết định đúng đắn.',
    content: `<h2>Tại sao phòng ngủ cần cách âm?</h2>
<p>Tiếng ồn từ đường phố, hàng xóm hay các phòng lân cận có thể làm gián đoạn giấc ngủ, ảnh hưởng trực tiếp đến sức khỏe và hiệu suất làm việc. Theo nghiên cứu của WHO, tiếng ồn ban đêm trên 40dB có thể gây ra các vấn đề sức khỏe nghiêm trọng.</p>
<h2>Các vật liệu cách âm phổ biến</h2>
<h3>1. Bông khoáng Rockwool</h3>
<p>Bông khoáng là lựa chọn hàng đầu cho cách âm phòng ngủ nhờ hệ số hút âm NRC lên đến 0,95. Ngoài ra, vật liệu này còn có khả năng chống cháy tốt và không độc hại.</p>
<h3>2. Tấm tiêu âm Melamine</h3>
<p>Với trọng lượng siêu nhẹ và khả năng hút âm xuất sắc, tấm Melamine thường được dùng cho trần và vách ngăn phòng ngủ cao cấp.</p>
<h2>Kết luận</h2>
<p>Việc đầu tư vào vật liệu cách âm cho phòng ngủ là quyết định đúng đắn, mang lại chất lượng cuộc sống tốt hơn. Liên hệ Remak để được tư vấn miễn phí.</p>`,
    meta_title: 'Hướng dẫn chọn vật liệu cách âm phòng ngủ hiệu quả | Remak',
    meta_description: 'Bài viết chi tiết hướng dẫn chọn vật liệu cách âm cho phòng ngủ: bông khoáng, tấm tiêu âm, panel sandwich. So sánh ưu nhược điểm từng loại.',
  },
  {
    id: 2,
    title: 'So sánh Rockwool và Glasswool: Loại nào tốt hơn?',
    excerpt: 'Rockwool và Glasswool đều là vật liệu cách âm, cách nhiệt phổ biến nhưng có những ưu và nhược điểm khác nhau. Bài viết so sánh chi tiết để giúp bạn lựa chọn đúng cho công trình của mình.',
    content: `<h2>Rockwool (Bông khoáng) là gì?</h2>
<p>Rockwool được sản xuất từ đá bazan nóng chảy, có khả năng chống cháy tuyệt đối (Class A1) và chịu nhiệt độ lên đến 1000°C. Đây là lựa chọn an toàn nhất cho các công trình yêu cầu phòng cháy chữa cháy cao.</p>
<h2>Glasswool (Bông thủy tinh) là gì?</h2>
<p>Glasswool được làm từ thủy tinh tái chế, nhẹ hơn và giá thành thấp hơn Rockwool. Phù hợp cho các công trình cần tiết kiệm chi phí mà vẫn đảm bảo hiệu quả cách âm cách nhiệt.</p>
<h2>Bảng so sánh chi tiết</h2>
<table><tr><th>Tiêu chí</th><th>Rockwool</th><th>Glasswool</th></tr><tr><td>Chống cháy</td><td>A1 (không cháy)</td><td>A2 (khó cháy)</td></tr><tr><td>Hệ số hút âm NRC</td><td>0,90-0,95</td><td>0,75-0,85</td></tr><tr><td>Giá thành</td><td>Cao hơn</td><td>Thấp hơn</td></tr></table>
<h2>Kết luận</h2>
<p>Nếu ưu tiên an toàn phòng cháy và hiệu quả cách âm tối đa, hãy chọn Rockwool. Nếu ngân sách hạn chế và yêu cầu không quá khắt khe, Glasswool là lựa chọn kinh tế hợp lý.</p>`,
    meta_title: 'So sánh Rockwool và Glasswool: Vật liệu cách âm nào tốt hơn? | Remak',
    meta_description: 'So sánh chi tiết Rockwool và Glasswool về khả năng cách âm, cách nhiệt, chống cháy và giá thành. Tư vấn chọn vật liệu phù hợp công trình.',
  },
  {
    id: 3,
    title: 'Chi phí cách nhiệt mái tôn – Bảng giá 2026',
    excerpt: 'Tổng hợp chi phí cách nhiệt mái tôn năm 2026 cho các giải pháp phổ biến: Foam PU phun, tấm XPS, bông Glasswool. Bao gồm giá vật liệu và nhân công thi công.',
    content: `<h2>Tại sao cần cách nhiệt mái tôn?</h2>
<p>Mái tôn hấp thụ nhiệt mặt trời và truyền vào trong nhà, khiến nhiệt độ trong nhà xưởng có thể lên đến 45-50°C vào mùa hè. Cách nhiệt đúng cách giúp giảm 10-15°C, tiết kiệm 30-40% chi phí điện điều hòa.</p>
<h2>Bảng giá vật liệu cách nhiệt mái tôn 2026</h2>
<h3>1. Foam PU Phun tại chỗ</h3>
<p><strong>Giá:</strong> 120.000 – 180.000 đ/m² (đã bao gồm thi công)</p>
<p><strong>Ưu điểm:</strong> Cách nhiệt tốt nhất, đồng thời chống thấm, phù hợp mái phức tạp.</p>
<h3>2. Tấm XPS cách nhiệt</h3>
<p><strong>Giá:</strong> 80.000 – 120.000 đ/m²</p>
<p><strong>Ưu điểm:</strong> Chịu nén tốt, chống thấm, dễ thi công, bền lâu dài.</p>
<h3>3. Tấm nhôm phản xạ nhiệt Radiant Barrier</h3>
<p><strong>Giá:</strong> 40.000 – 70.000 đ/m²</p>
<p><strong>Ưu điểm:</strong> Giá rẻ, thi công nhanh, phản xạ nhiệt bức xạ hiệu quả.</p>
<h2>Tổng kết</h2>
<p>Liên hệ Remak để được báo giá chính xác và tư vấn giải pháp phù hợp cho công trình của bạn. Chúng tôi cung cấp dịch vụ khảo sát và tư vấn miễn phí.</p>`,
    meta_title: 'Chi phí cách nhiệt mái tôn 2026 – Bảng giá từng loại vật liệu | Remak',
    meta_description: 'Bảng giá cách nhiệt mái tôn 2026: Foam PU phun, tấm XPS, bông Glasswool, tấm nhôm phản xạ. So sánh giá và hiệu quả từng giải pháp.',
  },
];

async function main() {
  console.log('=== Cập nhật dữ liệu sản phẩm và bài viết ===\n');

  // Step 1: Copy images to uploads and update product_images table
  const files = fs.readdirSync(ARTIFACT_DIR);

  for (const [productIdStr, prefix] of Object.entries(PRODUCT_IMAGES)) {
    const productId = parseInt(productIdStr);
    
    // Find the generated image file
    const imgFile = files.find(f => f.startsWith(prefix) && f.endsWith('.png'));
    if (!imgFile) {
      console.log(`⚠️  No image found for product ${productId} (${prefix})`);
      continue;
    }

    const srcPath = path.join(ARTIFACT_DIR, imgFile);
    const destName = `product-${productId}-${Date.now()}.png`;
    const destPath = path.join(UPLOADS_DIR, destName);

    fs.copyFileSync(srcPath, destPath);
    const imageUrl = `http://localhost:4000/uploads/${destName}`;
    console.log(`📦 Copied image for product ${productId}: ${destName}`);

    // Delete existing product_images
    await p.product_images.deleteMany({ where: { product_id: productId } });

    await p.product_images.create({
      data: {
        product_id: productId,
        image_url: imageUrl,
        alt_text: PRODUCT_DATA[productId]?.name || '',
        display_order: 1,
        is_featured: true,
      },
    });
    console.log(`✅ Updated product_images for product ${productId}`);

    // Update product name and metadata
    const data = PRODUCT_DATA[productId];
    if (data) {
      await p.products.update({
        where: { id: productId },
        data: {
          name: data.name,
          short_description: data.short_description,
          meta_title: data.meta_title,
          meta_description: data.meta_description,
        },
      });
      console.log(`✅ Updated product info: ${data.name}`);
    }
  }

  // Step 2: Update blog posts with proper Vietnamese
  console.log('\n=== Cập nhật bài viết ===\n');
  for (const post of BLOG_POSTS) {
    await p.blog_posts.update({
      where: { id: post.id },
      data: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        meta_title: post.meta_title,
        meta_description: post.meta_description,
        status: 'published',
      },
    });
    console.log(`✅ Updated blog post: ${post.title}`);
  }

  console.log('\n🎉 Hoàn thành! Tất cả dữ liệu đã được cập nhật.');
}

main().catch(console.error).finally(() => p['$disconnect']());
