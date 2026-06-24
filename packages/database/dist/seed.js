"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const prisma = new index_1.PrismaClient();
// bcrypt hash of "remak@2026" (10 rounds) — pre-computed for dev seed
const ADMIN_HASH = '$2b$10$OURSSukh.IUhukjSuu/mcuwIZQyqK.vT1G/WtP8ZH/mwBmBh2TzmG';
async function main() {
    console.log('Seeding database...');
    // ─── Cleanup ──────────────────────────────────────────────────────────────
    await prisma.blog_posts.deleteMany({});
    await prisma.products.deleteMany({});
    await prisma.categories.deleteMany({});
    await prisma.users.deleteMany({});
    await prisma.roles.deleteMany({});
    // ─── Roles ────────────────────────────────────────────────────────────────
    const adminRole = await prisma.roles.create({
        data: { code: 'admin', name: 'Quản trị viên', description: 'Toàn quyền hệ thống' }
    });
    // ─── Admin user ───────────────────────────────────────────────────────────
    const adminUser = await prisma.users.create({
        data: {
            username: 'admin',
            email: 'admin@remak.vn',
            password_hash: ADMIN_HASH,
            full_name: 'Admin Remak',
            role_id: adminRole.id,
            is_active: true,
        }
    });
    // ─── Categories ───────────────────────────────────────────────────────────
    const catCachAm = await prisma.categories.create({
        data: { name: 'Cách âm', slug: 'cach-am', description: 'Vật liệu cách âm chống ồn', display_order: 1 }
    });
    const catCachNhiet = await prisma.categories.create({
        data: { name: 'Cách nhiệt', slug: 'cach-nhiet', description: 'Vật liệu chống nóng, cách nhiệt', display_order: 2 }
    });
    const catBaoOn = await prisma.categories.create({
        data: { name: 'Bảo ôn lạnh', slug: 'bao-on-lanh', description: 'Bảo ôn hệ thống lạnh', display_order: 3 }
    });
    const catTieuAm = await prisma.categories.create({
        data: { name: 'Tiêu âm - Tán âm', slug: 'tieu-am', description: 'Vật liệu tiêu âm, xử lý phòng thu', display_order: 4 }
    });
    const catChongChay = await prisma.categories.create({
        data: { name: 'Chống cháy', slug: 'chong-chay', description: 'Vật liệu chống cháy lan', display_order: 5 }
    });
    // ─── Products ─────────────────────────────────────────────────────────────
    await prisma.products.createMany({
        data: [
            {
                sku: 'RMKCA-001',
                name: 'Bông khoáng cách âm cách nhiệt Rockwool',
                slug: 'bong-khoang-rockwool',
                category_id: catCachNhiet.id,
                price: 85000,
                original_price: 110000,
                description: 'Bông khoáng Rockwool chống cháy, cách nhiệt hiệu quả cao chuyên dùng cho thi công cách âm vách ngăn, cách nhiệt nhà xưởng.',
                short_description: 'Len đá Rockwool chống cháy A1, cách âm cách nhiệt',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2021/05/24/original/bong-khoang-remak-1_1621852556.jpg']),
                attributes: JSON.stringify({ unit: 'kiện', thickness: '50mm', density: '40kg/m3' }),
                is_featured: true,
                meta_title: 'Bông Khoáng Rockwool Cách Âm Chống Cháy | Remak',
                meta_description: 'Bông khoáng Rockwool chất lượng cao, giá tốt nhất. Giải pháp cách âm, cách nhiệt, chống cháy hoàn hảo cho mọi công trình.',
            },
            {
                sku: 'RMKCA-002',
                name: 'Bông khoáng dạng tấm Rockwool 80kg/m3',
                slug: 'bong-khoang-dang-tam-rockwool-80kg',
                category_id: catCachAm.id,
                price: 125000,
                original_price: 162000,
                description: 'Bông khoáng Rockwool tỷ trọng cao, chuyên cách âm vách ngăn và trần cho phòng hát, nhà máy.',
                short_description: 'Bông khoáng tỷ trọng cao 80kg/m3, chịu nhiệt 650°C',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2021/05/24/original/bong-khoang-remak-1_1621852556.jpg']),
                attributes: JSON.stringify({ unit: 'kiện', density: '80kg/m3' }),
                is_featured: true,
                meta_title: 'Bông Khoáng Rockwool 80kg/m3 Cách Âm Chống Cháy',
                meta_description: 'Mua bông khoáng Rockwool tỷ trọng 80kg giá sỉ tốt nhất.',
            },
            {
                sku: 'RMKTA-001',
                name: 'Gỗ tiêu âm đục lỗ Remak® Acoustic',
                slug: 'go-tieu-am-duc-lo',
                category_id: catTieuAm.id,
                price: 250000,
                original_price: 325000,
                description: 'Ván gỗ tiêu âm đục lỗ chuyên dụng xử lý âm vang cho hội trường, phòng họp, studio với thẩm mỹ cao.',
                short_description: 'Ván MDF đục lỗ hút âm NRC ~0.85, cốt lõi xanh chống ẩm',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2016/06/23/original/go-tieu-am-duc-lo_1_1_1466663983.jpg']),
                attributes: JSON.stringify({ unit: 'tấm' }),
                is_featured: true,
                meta_title: 'Gỗ Tiêu Âm Đục Lỗ Chuyên Dụng Giá Tốt Nhất | Remak',
                meta_description: 'Cung cấp tấm ván gỗ tiêu âm đục lỗ xử lý âm vang, trang trí nội thất hội trường, phòng thu chuyên nghiệp.',
            },
            {
                sku: 'RMKBO-001',
                name: 'Ống bảo ôn cao su lưu hóa',
                slug: 'ong-bao-on-cao-su-luu-hoa',
                category_id: catBaoOn.id,
                price: 45000,
                description: 'Bảo ôn cao su lưu hóa định hình dạng ống, chống đọng sương, cách nhiệt hệ thống ống đồng, chiller lạnh.',
                short_description: 'Ống cao su kín khí chống ngưng tụ, -50°C đến 105°C',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2016/06/25/original/cao-su-luu-hoa_thumb_1466843376.jpg']),
                attributes: JSON.stringify({ unit: 'ống' }),
                meta_title: 'Ống Bảo Ôn Cao Su Lưu Hóa Chống Ngưng Tụ | Remak',
                meta_description: 'Mua ống bảo ôn cao su lưu hóa chất lượng cao, giá sỉ. Chống đọng sương hoàn hảo cho hệ thống HVAC.',
            },
            {
                sku: 'RMKTA-002',
                name: 'Mút xốp tiêu âm phòng thu (Mút trứng)',
                slug: 'mut-xop-tieu-am-phong-thu',
                category_id: catTieuAm.id,
                price: 120000,
                description: 'Mút xốp hình trứng hấp thụ âm thanh dải tần cao và trung, giảm nhiễu âm hiệu quả.',
                short_description: 'Mút gai tiêu âm phòng thu, livestream, studio cá nhân',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2016/06/23/original/thumb_mut_trung_tieu_am_1466664337.jpg']),
                attributes: JSON.stringify({ unit: 'tấm' }),
                meta_title: 'Mút Trứng Tiêu Âm Phòng Thu Giá Rẻ | Remak',
                meta_description: 'Mút trứng tiêu âm, mút gai dán tường cách âm, xử lý tán âm chuyên nghiệp cho studio, phòng livestream.',
            },
            {
                sku: 'RMKCN-001',
                name: 'Tấm xốp cách nhiệt XPS Foam',
                slug: 'tam-xop-cach-nhiet-xps-foam',
                category_id: catCachNhiet.id,
                price: 95000,
                description: 'Tấm mút xốp XPS cách nhiệt nền móng, tường bao, chống nóng mái bê tông hiệu quả cao và chịu lực nén tuyệt vời.',
                short_description: 'XPS Extruded Polystyrene, λ=0.028 W/mK, chịu nén 250-500 kPa',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2021/04/18/original/cement-xps-thumb_1618748259.jpg']),
                attributes: JSON.stringify({ unit: 'tấm' }),
                is_featured: true,
                meta_title: 'Xốp XPS Cách Nhiệt Chống Nóng Mái Bê Tông | Remak',
                meta_description: 'Tấm xốp cách nhiệt XPS siêu nhẹ, chịu lực nén cao. Giải pháp hoàn hảo chống nóng mái bằng, vách tường.',
            },
            {
                sku: 'RMKCA-003',
                name: 'Gioăng cao su chữ V cách âm cửa ra vào',
                slug: 'gioang-cao-su-chu-v-cach-am-cua-ra-vao',
                category_id: catCachAm.id,
                price: 45000,
                description: 'Gioăng cao su dán viền cửa, chuyên trị hở khe cửa, chặn bụi và cách âm cửa ra vào, cửa sổ cực kỳ hiệu quả.',
                short_description: 'Dán keo 3M sẵn, thi công 5 phút, chống gió lùa',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2023/05/26/original/gioang-phot-ni-cach-am-tieu-am_3_1685072699.jpg']),
                attributes: JSON.stringify({ unit: 'cuộn' }),
                meta_title: 'Gioăng Cao Su Cách Âm Cửa Ra Vào Chống Ồn',
                meta_description: 'Mua gioăng cao su dán cửa chữ V cách âm cửa ra vào, chống ồn phòng ngủ. Thi công dễ dàng, giá rẻ nhất.',
            },
            {
                sku: 'RMKCN-002',
                name: 'Túi khí cách nhiệt Cát Tường',
                slug: 'tui-khi-cach-nhiet-cat-tuong',
                category_id: catCachNhiet.id,
                price: 32000,
                description: 'Vật liệu chống nóng mái tôn siêu nhẹ, giá rẻ, chuyên cách nhiệt nhà xưởng và mái tôn dân dụng.',
                short_description: 'Màng nhôm phản xạ 97% nhiệt bức xạ, siêu nhẹ',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2021/04/18/original/cement-xps-thumb_1618748259.jpg']),
                attributes: JSON.stringify({ unit: 'cuộn' }),
                meta_title: 'Túi Khí Cách Nhiệt Chống Nóng Mái Tôn',
                meta_description: 'Giải pháp chống nóng mái tôn giá rẻ với túi khí cách nhiệt.',
            },
            {
                sku: 'RMKTA-003',
                name: 'Gỗ tiêu âm xẻ rãnh Remak',
                slug: 'go-tieu-am-xe-ranh-remak',
                category_id: catTieuAm.id,
                price: 450000,
                description: 'Vật liệu trang trí và tiêu âm thẩm mỹ cao cho hội trường, phòng họp.',
                short_description: 'MDF phủ Melamine, CNC xẻ rãnh chính xác',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2016/06/23/original/go-tieu-am_thumb_1466670827.jpg']),
                attributes: JSON.stringify({ unit: 'tấm' }),
                meta_title: 'Gỗ Tiêu Âm Xẻ Rãnh Thẩm Mỹ',
                meta_description: 'Gỗ tiêu âm xẻ rãnh, tiêu âm hội trường.',
            },
            {
                sku: 'RMKBO-002',
                name: 'Ống gió mềm nhôm có bảo ôn',
                slug: 'ong-gio-mem-nhom-co-bao-on',
                category_id: catBaoOn.id,
                price: 210000,
                description: 'Ống dẫn gió thông thoáng điều hoà trung tâm có phủ lớp màng bảo ôn cách nhiệt.',
                short_description: 'Ống gió nhôm linh hoạt hệ HVAC, có lớp bảo ôn nhiệt',
                images: JSON.stringify(['https://www.tieuam.com/images/products/webp/ong-gio-mem-bao-on_thumb_1466760770.jpg']),
                attributes: JSON.stringify({ unit: 'ống' }),
                meta_title: 'Ống Gió Mềm Nhôm Có Bảo Ôn D200',
                meta_description: 'Ống gió mềm hệ điều hoà trung tâm.',
            },
            {
                sku: 'RMKCN-003',
                name: 'Tấm Panel EPS cách nhiệt 50mm',
                slug: 'tam-panel-eps-cach-nhiet-50mm',
                category_id: catCachNhiet.id,
                price: 185000,
                description: 'Panel tôn xốp cách nhiệt làm vách ngăn, trần nhà xưởng, phòng sạch siêu nhẹ và thi công nhanh.',
                short_description: '2 mặt tôn sơn tĩnh điện, lõi EPS tỷ trọng cao',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2021/12/31/original/tam-chong-chay-remak-fireoff-mgo-magie-oxide-board-10_1640942062.jpg']),
                attributes: JSON.stringify({ unit: 'm2' }),
                meta_title: 'Tấm Panel EPS Cách Nhiệt Giá Tốt | Remak',
                meta_description: 'Mua tấm Panel EPS 50mm giá rẻ làm nhà lắp ghép, nhà xưởng.',
            },
            {
                sku: 'RMKTA-004',
                name: 'Mút trứng tiêu âm (Mút gai) 50x50',
                slug: 'mut-trung-tieu-am-gai',
                category_id: catTieuAm.id,
                price: 35000,
                description: 'Mút xốp hình sọt trứng giúp hấp thụ âm thanh, giảm tiếng vang cho phòng thu âm, phòng streamer.',
                short_description: 'Tấm 50x50cm, siêu nhẹ, dán tường dễ dàng',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2016/06/23/original/thumb_mut_trung_tieu_am_1466664337.jpg']),
                attributes: JSON.stringify({ unit: 'tấm' }),
                meta_title: 'Mút Trứng Tiêu Âm Studio',
                meta_description: 'Mút trứng, mút gai tiêu âm phòng thu giá sỉ cực tốt.',
            },
            {
                sku: 'RMKBO-003',
                name: 'Băng keo nhôm cách nhiệt sợi thủy tinh',
                slug: 'bang-keo-nhom-soi-thuy-tinh',
                category_id: catBaoOn.id,
                price: 45000,
                description: 'Băng dính nhôm chịu nhiệt cao dùng để dán mí nối ống gió, bông thủy tinh, túi khí cách nhiệt.',
                short_description: 'Bám dính siêu chắc, chịu nhiệt cao, không khô keo',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2021/04/18/original/cement-xps-thumb_1618748259.jpg']),
                attributes: JSON.stringify({ unit: 'cuộn' }),
                meta_title: 'Băng Keo Nhôm Bạc Dán Ống Gió',
                meta_description: 'Băng keo nhôm bạc chịu nhiệt giá xưởng.',
            },
            {
                sku: 'RMKCN-004',
                name: 'Bông thuỷ tinh Glasswool không bạc',
                slug: 'bong-thuy-tinh-glasswool-khong-bac',
                category_id: catCachNhiet.id,
                price: 350000,
                original_price: 455000,
                description: 'Bông thuỷ tinh dạng cuộn mềm cách nhiệt chống cháy cho mái tôn nhà xưởng công nghiệp.',
                short_description: 'Cuộn mềm Glasswool, trải mái tôn chống nóng hiệu quả',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2025/12/09/original/tham-thuy-tinh-ecr-chong-chay-1_1765272478.jpg']),
                attributes: JSON.stringify({ unit: 'cuộn' }),
                is_featured: true,
                meta_title: 'Cuộn Bông Thủy Tinh Glasswool Cách Nhiệt',
                meta_description: 'Bông thuỷ tinh cách nhiệt mái tôn giá sỉ.',
            },
            {
                sku: 'RMKCN-005',
                name: 'Bông gốm Ceramic chịu nhiệt 1260 độ C',
                slug: 'bong-gom-ceramic-chiu-nhiet',
                category_id: catCachNhiet.id,
                price: 450000,
                description: 'Bông gốm cách nhiệt siêu cao, chống cháy hoàn hảo cho lò nung công nghiệp, lò luyện kim.',
                short_description: 'Chịu 1260°C, thành phần Alumino Silic, không amiang',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2023/03/07/original/bang-soi-gom-ceramic-dan-dinh-cach-nhiet-chong-chay_5_1678184116.jpg']),
                attributes: JSON.stringify({ unit: 'cuộn' }),
                meta_title: 'Bông Gốm Ceramic Chịu Nhiệt Cao | Remak',
                meta_description: 'Cung cấp bông gốm Ceramic cách nhiệt cho lò nung công nghiệp.',
            },
            {
                sku: 'RMKBO-004',
                name: 'Ống Bông Khoáng Rockwool Có Bạc',
                slug: 'ong-bong-khoang-rockwool-co-bac',
                category_id: catBaoOn.id,
                price: 155000,
                description: 'Bông khoáng dạng ống bọc bạc cách nhiệt hệ thống đường ống hơi nóng, ống dẫn nhiệt lò hơi.',
                short_description: 'Dạng ống xẻ rọc, phủ màng nhôm gia cường',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2021/05/24/original/bong-khoang-remak-1_1621852556.jpg']),
                attributes: JSON.stringify({ unit: 'ống' }),
                meta_title: 'Ống Bông Khoáng Rockwool Có Bạc | Remak',
                meta_description: 'Ống bảo ôn cách nhiệt lò hơi bằng bông khoáng.',
            },
            {
                sku: 'RMKCC-001',
                name: 'Tấm Panel Rockwool Chống Cháy 60 Phút',
                slug: 'tam-panel-rockwool-chong-chay',
                category_id: catChongChay.id,
                price: 450000,
                description: 'Panel tôn Rockwool chuyên làm vách ngăn nhà xưởng yêu cầu phòng cháy chữa cháy khắt khe.',
                short_description: 'Chứng nhận chống cháy EI60/EI90, lõi Rockwool 100kg/m3',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2021/12/31/original/tam-chong-chay-remak-fireoff-mgo-magie-oxide-board-10_1640942062.jpg']),
                attributes: JSON.stringify({ unit: 'm2' }),
                meta_title: 'Panel Rockwool Chống Cháy EI60 | Remak',
                meta_description: 'Panel chống cháy vách xưởng Rockwool đạt tiêu chuẩn PCCC.',
            },
            {
                sku: 'RMKTA-005',
                name: 'Gỗ tiêu âm đục lỗ tiêu chuẩn 1200x2400',
                slug: 'go-tieu-am-duc-lo-tieu-chuan',
                category_id: catTieuAm.id,
                price: 750000,
                description: 'Tấm gỗ MDF đục lỗ nguyên khổ lớn thi công ốp tường hội trường.',
                short_description: 'Khổ 1.2m×2.4m, thi công liền khối không nối',
                images: JSON.stringify(['https://www.tieuam.com/images/products/2016/06/23/original/go-tieu-am-duc-lo_1_1_1466663983.jpg']),
                attributes: JSON.stringify({ unit: 'tấm' }),
                meta_title: 'Gỗ Tiêu Âm Nguyên Tấm Lớn | Remak',
                meta_description: 'Tấm gỗ đục lỗ tiêu âm khổ lớn 1200x2400.',
            },
        ]
    });
    // ─── Blog Posts ───────────────────────────────────────────────────────────
    await prisma.blog_posts.createMany({
        data: [
            {
                title: 'Hướng dẫn thi công cách âm phòng karaoke đạt chuẩn 2026',
                slug: 'huong-dan-thi-cong-cach-am-phong-karaoke-dat-chuan',
                content: '<p>Thi công cách âm phòng karaoke đòi hỏi kỹ thuật nhiều lớp (layering) kết hợp giữa các vật liệu tiêu âm, cách âm, giảm chấn.</p><p>Lớp ngoài cùng thường là tường gạch, tiếp theo là khung xương kẽm. Ở giữa bơm Foam hoặc chèn Bông khoáng Rockwool tỷ trọng từ 50-80kg/m3. Cuối cùng đóng thạch cao và ốp thêm lớp Gỗ tiêu âm hoặc Mút bọc nỉ bên ngoài.</p>',
                excerpt: 'Kinh nghiệm thi công cách âm phòng karaoke chuyên nghiệp, sử dụng bông khoáng, cao su non, gỗ tiêu âm giúp chặn tiếng ồn 100%.',
                author_id: adminUser.id,
                status: 'published',
                published_at: new Date(),
                meta_title: 'Hướng dẫn cách âm phòng Karaoke chi tiết A-Z | Remak',
                meta_description: 'Kinh nghiệm thi công cách âm phòng karaoke chuyên nghiệp, sử dụng bông khoáng, cao su non, gỗ tiêu âm giúp chặn tiếng ồn 100%.',
            },
            {
                title: 'Bông khoáng Rockwool có độc không? Những lầm tưởng phổ biến',
                slug: 'bong-khoang-rockwool-co-doc-khong',
                content: '<p>Rất nhiều người nhầm lẫn giữa bông khoáng (Rockwool) và amiang. Rockwool hoàn toàn không chứa amiang và an toàn cho sức khỏe. Sợi bông khoáng đủ lớn để không chui vào phế nang phổi, tuy nhiên khi thi công vẫn cần mặc đồ bảo hộ và đeo kính/khẩu trang để tránh ngứa da do bụi khoáng.</p>',
                excerpt: 'Giải đáp thắc mắc bông khoáng có độc hại không, cách thi công an toàn và phân biệt với amiang.',
                author_id: adminUser.id,
                status: 'published',
                published_at: new Date(),
                meta_title: 'Bông khoáng Rockwool có độc không? Sự thật cần biết',
                meta_description: 'Giải đáp thắc mắc bông khoáng có độc hại không, cách thi công an toàn và phân biệt với amiang.',
            },
            {
                title: 'So sánh bông khoáng Rockwool vs bông thủy tinh Glasswool: Nên chọn loại nào?',
                slug: 'so-sanh-bong-khoang-rockwool-vs-glasswool',
                content: '<p>Rockwool (bông khoáng) và Glasswool (bông thủy tinh) là hai vật liệu cách nhiệt phổ biến nhất hiện nay. Cả hai đều xuất sắc trong việc cách âm và cách nhiệt, nhưng có những điểm khác biệt quan trọng về nhiệt độ chịu đựng, chi phí và ứng dụng.</p><h2>Rockwool</h2><ul><li>Chịu nhiệt đến 1000°C</li><li>Chống cháy cấp độ A1</li><li>Giá cao hơn Glasswool 20-30%</li></ul><h2>Glasswool</h2><ul><li>Chịu nhiệt đến 300-500°C</li><li>Giá thành thấp hơn</li><li>Nhẹ hơn, dễ thi công hơn</li></ul>',
                excerpt: 'Phân tích chi tiết ưu nhược điểm của bông khoáng Rockwool và bông thủy tinh Glasswool để giúp bạn chọn đúng vật liệu.',
                author_id: adminUser.id,
                status: 'published',
                published_at: new Date(),
                meta_title: 'Bông Khoáng vs Bông Thủy Tinh: So Sánh Chi Tiết | Remak',
                meta_description: 'Phân tích chi tiết ưu nhược điểm của Rockwool và Glasswool. Nên chọn bông khoáng hay bông thủy tinh cho công trình của bạn?',
            },
        ]
    });
    console.log('✓ Database seeded successfully!');
    console.log(`  - Admin user: admin@remak.vn / remak@2026`);
    console.log(`  - 5 categories`);
    console.log(`  - 18 products`);
    console.log(`  - 3 blog posts`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
