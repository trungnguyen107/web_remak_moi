/**
 * seed.js — Chạy: node seed.js (từ thư mục packages/database)
 * Hoặc: npm run seed
 */
const { PrismaClient } = require('./generated-client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Ảnh Unsplash riêng biệt theo loại sản phẩm
const IMG = {
  bongKhoang:    'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=800&auto=format&fit=crop',
  bongThuocTinh: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?q=80&w=800&auto=format&fit=crop',
  glasswool:     'https://images.unsplash.com/photo-1590483838237-774f8ff4cc2b?q=80&w=800&auto=format&fit=crop',
  xopXPS:        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=800&auto=format&fit=crop',
  xopPU:         'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?q=80&w=800&auto=format&fit=crop',
  panel:         'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800&auto=format&fit=crop',
  goTieuAm:      'https://images.unsplash.com/photo-1516455590571-18256e5bb9ff?q=80&w=800&auto=format&fit=crop',
  mutTrung:      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop',
  gioang:        'https://images.unsplash.com/photo-1617791160588-241658ad943d?q=80&w=800&auto=format&fit=crop',
  ongBaoOn:      'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop',
  ongGio:        'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?q=80&w=800&auto=format&fit=crop',
  chongChay:     'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop',
  bangKeo:       'https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=800&auto=format&fit=crop',
  tuiKhi:        'https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?q=80&w=800&auto=format&fit=crop',
  gom:           'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?q=80&w=800&auto=format&fit=crop',
};

function img(key) {
  return JSON.stringify([IMG[key]]);
}

async function main() {
  console.log('🌱 Bắt đầu seed database...\n');

  // ─── Cleanup ──────────────────────────────────────────────────────────────
  await prisma.blog_posts.deleteMany({});
  await prisma.products.deleteMany({});
  await prisma.categories.deleteMany({});
  await prisma.users.deleteMany({});
  await prisma.roles.deleteMany({});

  // ─── Role ────────────────────────────────────────────────────────────────
  const adminRole = await prisma.roles.create({
    data: { code: 'admin', name: 'Quản trị viên', description: 'Toàn quyền hệ thống' }
  });
  await prisma.roles.create({
    data: { code: 'staff', name: 'Nhân viên', description: 'Quản lý sản phẩm và đơn hàng' }
  });

  // ─── Admin user ───────────────────────────────────────────────────────────
  const adminUser = await prisma.users.create({
    data: {
      username: 'admin',
      email: 'admin@remak.vn',
      password_hash: await bcrypt.hash('remak@2026', 10),
      full_name: 'Admin Remak',
      role_id: adminRole.id,
      is_active: true,
    }
  });
  console.log(`✓ Admin: admin@remak.vn / remak@2026`);

  // ─── Categories ───────────────────────────────────────────────────────────
  const cats = await Promise.all([
    prisma.categories.create({ data: { name: 'Cách âm', slug: 'cach-am', description: 'Vật liệu cách âm chống ồn', display_order: 1 } }),
    prisma.categories.create({ data: { name: 'Cách nhiệt', slug: 'cach-nhiet', description: 'Vật liệu chống nóng, cách nhiệt', display_order: 2 } }),
    prisma.categories.create({ data: { name: 'Bảo ôn lạnh', slug: 'bao-on-lanh', description: 'Bảo ôn hệ thống lạnh', display_order: 3 } }),
    prisma.categories.create({ data: { name: 'Tiêu âm - Tán âm', slug: 'tieu-am', description: 'Vật liệu tiêu âm, xử lý phòng thu', display_order: 4 } }),
    prisma.categories.create({ data: { name: 'Chống cháy', slug: 'chong-chay', description: 'Vật liệu chống cháy lan', display_order: 5 } }),
    prisma.categories.create({ data: { name: 'Phụ kiện', slug: 'phu-kien', description: 'Keo, băng dán, phụ kiện thi công', display_order: 6 } }),
  ]);
  const [catCachAm, catCachNhiet, catBaoOn, catTieuAm, catChongChay, catPhuKien] = cats;
  console.log(`✓ ${cats.length} danh mục`);

  // ─── Products ─────────────────────────────────────────────────────────────
  await prisma.products.createMany({
    data: [
      // ── Bông khoáng (Cách âm + Cách nhiệt) ───────────────────────────────
      {
        sku: 'RMKCA-001',
        name: 'Bông khoáng cách âm cách nhiệt Rockwool',
        slug: 'bong-khoang-rockwool',
        category_id: catCachNhiet.id,
        price: 85000, original_price: 110000,
        description: 'Bông khoáng Rockwool chống cháy cấp A1, cách nhiệt hiệu quả cao chuyên dùng cho thi công cách âm vách ngăn, cách nhiệt nhà xưởng. Hệ số dẫn nhiệt λ=0.034 W/mK.',
        short_description: 'Len đá Rockwool chống cháy A1, λ=0.034 W/mK',
        images: img('bongKhoang'),
        attributes: JSON.stringify({ unit: 'kiện', thickness: '50mm', density: '40kg/m3' }),
        is_featured: true,
        meta_title: 'Bông Khoáng Rockwool Cách Âm Chống Cháy | Remak',
        meta_description: 'Bông khoáng Rockwool chất lượng cao, giá tốt nhất. Cách âm, cách nhiệt, chống cháy A1.',
      },
      {
        sku: 'RMKCA-002',
        name: 'Bông khoáng dạng tấm Rockwool 80kg/m3',
        slug: 'bong-khoang-dang-tam-rockwool-80kg',
        category_id: catCachAm.id,
        price: 125000, original_price: 162000,
        description: 'Bông khoáng Rockwool tỷ trọng cao 80kg/m3, chuyên cách âm vách ngăn và trần cho phòng hát karaoke, phòng họp, nhà máy. Chịu nhiệt đến 650°C.',
        short_description: 'Tỷ trọng cao 80kg/m3, chịu nhiệt 650°C',
        images: img('bongThuocTinh'),
        attributes: JSON.stringify({ unit: 'kiện', density: '80kg/m3' }),
        is_featured: true,
        meta_title: 'Bông Khoáng Rockwool 80kg/m3 Cách Âm Chống Cháy',
        meta_description: 'Mua bông khoáng Rockwool tỷ trọng 80kg giá sỉ tốt nhất.',
      },
      {
        sku: 'RMKCA-003',
        name: 'Bông khoáng Rockwool dạng cuộn 40kg/m3',
        slug: 'bong-khoang-rockwool-cuon-40kg',
        category_id: catCachNhiet.id,
        price: 65000, original_price: 85000,
        description: 'Bông khoáng dạng cuộn mềm linh hoạt, dễ thi công trải mái tôn, ốp tường, cách nhiệt nhà xưởng, kho lạnh.',
        short_description: 'Cuộn mềm linh hoạt, dễ trải mái tôn, cách nhiệt tốt',
        images: img('bongKhoang'),
        attributes: JSON.stringify({ unit: 'cuộn', thickness: '50mm' }),
        is_featured: false,
        meta_title: 'Bông Khoáng Cuộn Cách Nhiệt Mái Tôn | Remak',
        meta_description: 'Bông khoáng dạng cuộn cách nhiệt mái tôn, nhà xưởng giá sỉ.',
      },

      // ── Bông thủy tinh (Glasswool) ────────────────────────────────────────
      {
        sku: 'RMKCN-001',
        name: 'Bông thuỷ tinh Glasswool cuộn không bạc',
        slug: 'bong-thuy-tinh-glasswool-khong-bac',
        category_id: catCachNhiet.id,
        price: 350000, original_price: 455000,
        description: 'Bông thuỷ tinh Glasswool dạng cuộn mềm cách nhiệt chống cháy cho mái tôn nhà xưởng công nghiệp. Hệ số dẫn nhiệt λ=0.035 W/mK.',
        short_description: 'Cuộn mềm Glasswool, λ=0.035 W/mK, nhẹ bền',
        images: img('glasswool'),
        attributes: JSON.stringify({ unit: 'cuộn' }),
        is_featured: true,
        meta_title: 'Cuộn Bông Thủy Tinh Glasswool Cách Nhiệt | Remak',
        meta_description: 'Bông thuỷ tinh Glasswool cách nhiệt mái tôn giá sỉ tốt nhất.',
      },
      {
        sku: 'RMKCN-002',
        name: 'Bông thuỷ tinh Glasswool cuộn có bạc 1 mặt',
        slug: 'bong-thuy-tinh-glasswool-co-bac',
        category_id: catCachNhiet.id,
        price: 420000, original_price: 546000,
        description: 'Bông thuỷ tinh cuộn có lớp bạc phản xạ nhiệt 1 mặt, tăng hiệu quả cách nhiệt thêm 30%, tiết kiệm điện điều hoà.',
        short_description: 'Glasswool + bạc phản xạ, tiết kiệm điện điều hòa',
        images: img('glasswool'),
        attributes: JSON.stringify({ unit: 'cuộn' }),
        is_featured: false,
        meta_title: 'Bông Thủy Tinh Có Bạc Phản Xạ Nhiệt | Remak',
        meta_description: 'Bông thủy tinh Glasswool một mặt bạc cách nhiệt, chống nóng mái tôn hiệu quả cao.',
      },

      // ── Bông gốm Ceramic ──────────────────────────────────────────────────
      {
        sku: 'RMKCN-003',
        name: 'Bông gốm Ceramic chịu nhiệt 1260°C',
        slug: 'bong-gom-ceramic-chiu-nhiet',
        category_id: catCachNhiet.id,
        price: 450000,
        description: 'Bông gốm Alumino Silic cách nhiệt siêu cao, chống cháy hoàn hảo cho lò nung công nghiệp, lò luyện kim. Không chứa amiang.',
        short_description: 'Alumino Silic, chịu 1260°C, không amiang',
        images: img('gom'),
        is_featured: false,
        meta_title: 'Bông Gốm Ceramic Chịu Nhiệt Cao 1260°C | Remak',
        meta_description: 'Cung cấp bông gốm Ceramic cách nhiệt cho lò nung công nghiệp.',
      },

      // ── Xốp / Foam ────────────────────────────────────────────────────────
      {
        sku: 'RMKCN-004',
        name: 'Tấm xốp cách nhiệt XPS 50mm',
        slug: 'tam-xop-cach-nhiet-xps-foam',
        category_id: catCachNhiet.id,
        price: 95000, original_price: 125000,
        description: 'Tấm xốp đùn XPS cách nhiệt nền móng, tường bao, chống nóng mái bê tông. Hệ số dẫn nhiệt λ=0.028 W/mK, chịu nén 250-500 kPa, không thấm nước.',
        short_description: 'λ=0.028 W/mK, chịu nén 250-500 kPa, chống thấm',
        images: img('xopXPS'),
        attributes: JSON.stringify({ unit: 'm²' }),
        is_featured: true,
        meta_title: 'Xốp XPS 50mm Cách Nhiệt Chống Nóng Mái Bê Tông | Remak',
        meta_description: 'Tấm xốp cách nhiệt XPS siêu nhẹ, chịu lực nén cao, chống nóng mái bằng.',
      },
      {
        sku: 'RMKCN-005',
        name: 'Túi khí nhôm cách nhiệt chống nóng mái tôn',
        slug: 'tui-khi-nhom-cach-nhiet-mai-ton',
        category_id: catCachNhiet.id,
        price: 32000,
        description: 'Màng nhôm phản xạ nhiệt bức xạ mặt trời 97%, kết hợp lớp khí đệm, giải pháp chống nóng mái tôn siêu nhẹ giá rẻ.',
        short_description: 'Màng nhôm phản xạ 97% nhiệt bức xạ, siêu nhẹ',
        images: img('tuiKhi'),
        attributes: JSON.stringify({ unit: 'm²' }),
        is_featured: false,
        meta_title: 'Túi Khí Nhôm Cách Nhiệt Chống Nóng Mái Tôn | Remak',
        meta_description: 'Giải pháp chống nóng mái tôn giá rẻ với túi khí nhôm phản xạ nhiệt.',
      },
      {
        sku: 'RMKCN-006',
        name: 'Tấm Panel EPS cách nhiệt 50mm (Tôn xốp)',
        slug: 'tam-panel-eps-cach-nhiet-50mm',
        category_id: catCachNhiet.id,
        price: 185000,
        description: 'Panel tôn xốp EPS 2 mặt tôn sơn tĩnh điện, lõi EPS tỷ trọng cao, cách nhiệt vách ngăn nhà xưởng, phòng sạch, kho lạnh. Thi công nhanh.',
        short_description: '2 mặt tôn sơn tĩnh điện, lõi EPS tỷ trọng cao',
        images: img('panel'),
        attributes: JSON.stringify({ unit: 'm²' }),
        is_featured: false,
        meta_title: 'Tấm Panel EPS Cách Nhiệt Tôn Xốp Giá Tốt | Remak',
        meta_description: 'Mua tấm Panel EPS 50mm giá rẻ làm nhà lắp ghép, nhà xưởng.',
      },

      // ── Tiêu âm – Tán âm ─────────────────────────────────────────────────
      {
        sku: 'RMKTA-001',
        name: 'Tấm gỗ tiêu âm đục lỗ Remak® Acoustic',
        slug: 'go-tieu-am-duc-lo',
        category_id: catTieuAm.id,
        price: 250000, original_price: 325000,
        description: 'Ván gỗ MDF lõi xanh chống ẩm đục lỗ chuyên dụng xử lý âm vang cho hội trường, phòng họp, studio. NRC ~0.85. Lỗ 3/6/8mm tuỳ chọn.',
        short_description: 'MDF lõi xanh chống ẩm, NRC ~0.85, lỗ 3/6/8mm',
        images: img('goTieuAm'),
        attributes: JSON.stringify({ unit: 'm²' }),
        is_featured: true,
        meta_title: 'Gỗ Tiêu Âm Đục Lỗ Chuyên Dụng Giá Tốt Nhất | Remak',
        meta_description: 'Cung cấp tấm ván gỗ tiêu âm đục lỗ xử lý âm vang, trang trí nội thất hội trường, phòng thu.',
      },
      {
        sku: 'RMKTA-002',
        name: 'Tấm gỗ tiêu âm xẻ rãnh Remak',
        slug: 'go-tieu-am-xe-ranh-remak',
        category_id: catTieuAm.id,
        price: 450000,
        description: 'MDF phủ Melamine cao cấp CNC xẻ rãnh chính xác, vừa tiêu âm vừa trang trí thẩm mỹ cho hội trường, phòng họp, nhà hàng.',
        short_description: 'MDF phủ Melamine cao cấp, CNC xẻ rãnh chính xác',
        images: img('goTieuAm'),
        attributes: JSON.stringify({ unit: 'm²' }),
        is_featured: false,
        meta_title: 'Gỗ Tiêu Âm Xẻ Rãnh Thẩm Mỹ | Remak',
        meta_description: 'Gỗ tiêu âm xẻ rãnh, tiêu âm hội trường. Giá sỉ tốt nhất.',
      },
      {
        sku: 'RMKTA-003',
        name: 'Gỗ tiêu âm đục lỗ khổ lớn 1200×2400mm',
        slug: 'go-tieu-am-duc-lo-kho-lon',
        category_id: catTieuAm.id,
        price: 750000,
        description: 'Tấm gỗ MDF đục lỗ nguyên khổ lớn 1.2m×2.4m thi công ốp tường hội trường, nhà hát, phòng thể thao, liền mạch không nối.',
        short_description: 'Khổ 1.2m×2.4m, thi công liền khối không nối',
        images: img('goTieuAm'),
        attributes: JSON.stringify({ unit: 'tấm' }),
        is_featured: false,
        meta_title: 'Gỗ Tiêu Âm Khổ Lớn 1200x2400 | Remak',
        meta_description: 'Tấm gỗ đục lỗ tiêu âm khổ lớn 1200x2400.',
      },
      {
        sku: 'RMKTA-004',
        name: 'Mút xốp tiêu âm cao cấp (Acoustic Foam)',
        slug: 'mut-xop-tieu-am-cao-cap',
        category_id: catTieuAm.id,
        price: 120000,
        description: 'Acoustic foam melamine cao cấp hấp thụ âm thanh dải tần rộng, giảm tiếng vang và nhiễu âm cho phòng thu, studio, home theatre.',
        short_description: 'Acoustic foam, hút âm tần rộng, không bắt lửa',
        images: img('mutTrung'),
        attributes: JSON.stringify({ unit: 'm²' }),
        is_featured: false,
        meta_title: 'Mút Tiêu Âm Acoustic Foam Cao Cấp | Remak',
        meta_description: 'Mút tiêu âm acoustic foam dán tường phòng thu, studio giá tốt.',
      },
      {
        sku: 'RMKTA-005',
        name: 'Mút trứng tiêu âm (Mút gai) 50×50cm',
        slug: 'mut-trung-tieu-am-gai',
        category_id: catTieuAm.id,
        price: 35000,
        description: 'Mút xốp hình sọt trứng hấp thụ âm thanh tần cao và trung, giảm tiếng vang cho phòng thu, phòng streamer, phòng hội nghị nhỏ.',
        short_description: 'Tấm 50×50cm, siêu nhẹ, dán tường dễ dàng',
        images: img('mutTrung'),
        attributes: JSON.stringify({ unit: 'tấm' }),
        is_featured: false,
        meta_title: 'Mút Trứng Tiêu Âm Studio Giá Sỉ | Remak',
        meta_description: 'Mút trứng, mút gai tiêu âm phòng thu giá sỉ cực tốt.',
      },

      // ── Cách âm ────────────────────────────────────────────────────────────
      {
        sku: 'RMKCA-004',
        name: 'Gioăng cao su chữ V cách âm cửa ra vào',
        slug: 'gioang-cao-su-chu-v-cach-am-cua',
        category_id: catCachAm.id,
        price: 45000,
        description: 'Gioăng cao su chữ V dán viền cửa, chặn khe hở cách âm cửa ra vào, cửa sổ, chống bụi, gió lùa. Keo 3M sẵn, thi công 5 phút.',
        short_description: 'Keo 3M sẵn, thi công 5 phút, chống gió lùa',
        images: img('gioang'),
        attributes: JSON.stringify({ unit: 'cuộn' }),
        is_featured: false,
        meta_title: 'Gioăng Cao Su Cách Âm Cửa Ra Vào | Remak',
        meta_description: 'Mua gioăng cao su dán cửa chữ V cách âm cửa ra vào, chống ồn phòng ngủ.',
      },

      // ── Bảo ôn ─────────────────────────────────────────────────────────────
      {
        sku: 'RMKBO-001',
        name: 'Ống bảo ôn cao su lưu hoá NBR',
        slug: 'ong-bao-on-cao-su-luu-hoa',
        category_id: catBaoOn.id,
        price: 45000,
        description: 'Ống bảo ôn cao su lưu hoá NBR dạng hình sẵn, chống đọng sương, cách nhiệt hệ thống ống đồng điều hoà, chiller, kho lạnh. Nhiệt độ -50°C đến 105°C.',
        short_description: 'Cấu trúc ô kín, -50°C đến 105°C, chống ngưng tụ',
        images: img('ongBaoOn'),
        attributes: JSON.stringify({ unit: 'm' }),
        is_featured: true,
        meta_title: 'Ống Bảo Ôn Cao Su NBR Chống Ngưng Tụ | Remak',
        meta_description: 'Mua ống bảo ôn cao su NBR chống đọng sương hệ thống HVAC.',
      },
      {
        sku: 'RMKBO-002',
        name: 'Ống bảo ôn bông khoáng Rockwool có bạc',
        slug: 'ong-bong-khoang-rockwool-co-bac',
        category_id: catBaoOn.id,
        price: 155000,
        description: 'Bông khoáng dạng ống bọc bạc gia cường cách nhiệt hệ thống đường ống hơi nóng, ống dẫn nhiệt lò hơi, đường ống công nghiệp nhiệt độ cao.',
        short_description: 'Ống xẻ rọc, phủ màng nhôm gia cường, dễ lắp',
        images: img('ongBaoOn'),
        attributes: JSON.stringify({ unit: 'm' }),
        is_featured: false,
        meta_title: 'Ống Bảo Ôn Rockwool Có Bạc Nhiệt Độ Cao | Remak',
        meta_description: 'Ống bảo ôn cách nhiệt lò hơi bằng bông khoáng, bề mặt bạc.',
      },
      {
        sku: 'RMKBO-003',
        name: 'Ống gió mềm nhôm có bảo ôn D200',
        slug: 'ong-gio-mem-nhom-co-bao-on',
        category_id: catBaoOn.id,
        price: 210000,
        description: 'Ống dẫn gió thông thoáng hệ điều hoà trung tâm VRF/VRV có phủ lớp bảo ôn cách nhiệt. Linh hoạt uốn cong, phù hợp không gian hẹp.',
        short_description: 'Ống gió nhôm linh hoạt hệ HVAC, kèm lớp bảo ôn',
        images: img('ongGio'),
        attributes: JSON.stringify({ unit: 'm' }),
        is_featured: false,
        meta_title: 'Ống Gió Mềm Nhôm Có Bảo Ôn D200 | Remak',
        meta_description: 'Ống gió mềm hệ điều hoà trung tâm, có lớp bảo ôn nhiệt.',
      },

      // ── Chống cháy ─────────────────────────────────────────────────────────
      {
        sku: 'RMKCC-001',
        name: 'Tấm Panel Rockwool Chống Cháy EI60',
        slug: 'tam-panel-rockwool-chong-chay-ei60',
        category_id: catChongChay.id,
        price: 450000,
        description: 'Panel tôn lõi Rockwool 100kg/m3 chuyên làm vách ngăn nhà xưởng yêu cầu PCCC khắt khe. Đạt chứng nhận EI60/EI90, ngăn cháy lan tối thiểu 60-90 phút.',
        short_description: 'Chứng nhận EI60/EI90, lõi Rockwool 100kg/m3',
        images: img('chongChay'),
        attributes: JSON.stringify({ unit: 'm²' }),
        is_featured: false,
        meta_title: 'Panel Rockwool Chống Cháy EI60 | Remak',
        meta_description: 'Panel chống cháy vách xưởng Rockwool đạt tiêu chuẩn PCCC EI60.',
      },

      // ── Phụ kiện ───────────────────────────────────────────────────────────
      {
        sku: 'RMKPK-001',
        name: 'Băng keo nhôm bạc sợi thuỷ tinh',
        slug: 'bang-keo-nhom-soi-thuy-tinh',
        category_id: catPhuKien.id,
        price: 45000,
        description: 'Băng dính nhôm bạc sợi thuỷ tinh chịu nhiệt cao, bám dính siêu chắc dùng để dán mí nối ống gió, bông thuỷ tinh, túi khí cách nhiệt, bảo ôn.',
        short_description: 'Bám dính siêu chắc, chịu nhiệt cao, không khô keo',
        images: img('bangKeo'),
        attributes: JSON.stringify({ unit: 'cuộn' }),
        is_featured: false,
        meta_title: 'Băng Keo Nhôm Bạc Dán Ống Gió | Remak',
        meta_description: 'Băng keo nhôm bạc chịu nhiệt dán mí nối ống gió, bông thuỷ tinh.',
      },
      {
        sku: 'RMKPK-002',
        name: 'Gioăng cao su EPDM chịu nhiệt 150°C',
        slug: 'gioang-cao-su-epdm-chiu-nhiet',
        category_id: catPhuKien.id,
        price: 35000,
        description: 'Gioăng EPDM chịu nhiệt 150°C, chống thấm, chống UV bền 10+ năm. Dùng cho cửa lò, cửa xe, thiết bị công nghiệp, hệ thống ống.',
        short_description: 'EPDM chịu nhiệt 150°C, chống UV, bền 10+ năm',
        images: img('gioang'),
        attributes: JSON.stringify({ unit: 'm' }),
        is_featured: false,
        meta_title: 'Gioăng Cao Su EPDM Chịu Nhiệt 150°C | Remak',
        meta_description: 'Gioăng EPDM chịu nhiệt cao, chống thấm cho cửa lò, thiết bị công nghiệp.',
      },
    ]
  });
  console.log(`✓ 21 sản phẩm`);

  // ─── Blog Posts ───────────────────────────────────────────────────────────
  await prisma.blog_posts.createMany({
    data: [
      {
        title: 'Hướng dẫn thi công cách âm phòng karaoke đạt chuẩn 2026',
        slug: 'huong-dan-thi-cong-cach-am-phong-karaoke-dat-chuan',
        content: '<p>Thi công cách âm phòng karaoke đòi hỏi kỹ thuật nhiều lớp (layering) kết hợp giữa các vật liệu tiêu âm, cách âm, giảm chấn rung động. Bài viết hướng dẫn chi tiết từ khâu thiết kế đến hoàn thiện.</p>',
        excerpt: 'Kinh nghiệm thi công cách âm phòng karaoke chuyên nghiệp từ A-Z.',
        author_id: adminUser.id,
        status: 'published',
        published_at: new Date(),
        meta_title: 'Hướng dẫn cách âm phòng Karaoke A-Z | Remak',
        meta_description: 'Thi công cách âm phòng karaoke chuyên nghiệp, sử dụng bông khoáng, gỗ tiêu âm.',
      },
      {
        title: 'Bông khoáng Rockwool có độc không? Những lầm tưởng phổ biến',
        slug: 'bong-khoang-rockwool-co-doc-khong',
        content: '<p>Rất nhiều người nhầm lẫn giữa bông khoáng (Rockwool) và amiang (Asbestos). Rockwool hoàn toàn không chứa amiang và an toàn cho sức khỏe khi thi công đúng cách.</p>',
        excerpt: 'Giải đáp thắc mắc bông khoáng có độc hại không và cách thi công an toàn.',
        author_id: adminUser.id,
        status: 'published',
        published_at: new Date(),
        meta_title: 'Bông khoáng Rockwool có độc không? | Remak',
        meta_description: 'Giải đáp thắc mắc bông khoáng có độc hại không, cách thi công an toàn.',
      },
      {
        title: 'So sánh Rockwool và Glasswool: Nên chọn loại nào?',
        slug: 'so-sanh-bong-khoang-rockwool-va-glasswool',
        content: '<p>Rockwool (bông khoáng) và Glasswool (bông thuỷ tinh) là hai vật liệu cách nhiệt phổ biến nhất. Cả hai đều tốt nhưng có sự khác biệt về nhiệt độ chịu đựng, trọng lượng và chi phí.</p>',
        excerpt: 'Phân tích chi tiết ưu nhược điểm của Rockwool và Glasswool.',
        author_id: adminUser.id,
        status: 'published',
        published_at: new Date(),
        meta_title: 'Rockwool vs Glasswool: So Sánh Chi Tiết | Remak',
        meta_description: 'Nên chọn bông khoáng Rockwool hay bông thuỷ tinh Glasswool cho công trình?',
      },
    ]
  });
  console.log(`✓ 3 bài viết`);

  console.log('\n✅ Seed hoàn tất!');
  console.log('   Admin: admin@remak.vn / remak@2026');
}

main()
  .catch((e) => {
    console.error('❌ Seed thất bại:', e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
