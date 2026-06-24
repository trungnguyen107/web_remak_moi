-- ============================================================
-- REMAK.VN — Full Product Catalog Seed
-- Source: https://mutgai.com/  (scraped 2026-06-18)
-- Run: psql -U <user> -d <db> -f seed_products_full.sql
-- ============================================================

-- ── 0. CATEGORIES (chuẩn hoá slug theo frontend) ────────────
INSERT INTO categories (name, slug, description, is_active, display_order) VALUES
  ('Vật Liệu Cách Âm',    'cach-am',    'Bông khoáng, bông thủy tinh, tấm panel, cabin cách âm',          true, 1),
  ('Vật Liệu Cách Nhiệt', 'cach-nhiet', 'XPS, EPS, PE foam, foam PU, tấm nhôm phản xạ nhiệt',              true, 2),
  ('Vật Liệu Tiêu Âm',    'tieu-am',    'Mút tiêu âm, gỗ tiêu âm, len gỗ, tấm acoustic trang trí',        true, 3),
  ('Bảo Ôn Lạnh & HVAC',  'bao-on-lanh','Ống bảo ôn điều hoà, ống gió, vật tư cơ điện lạnh',              true, 4),
  ('Vật Liệu Chống Cháy', 'chong-chay', 'Bông gốm Ceramic Fiber, tấm chống cháy CSB, lưới thủy tinh',     true, 5)
ON CONFLICT (slug) DO UPDATE SET
  name         = EXCLUDED.name,
  description  = EXCLUDED.description,
  display_order = EXCLUDED.display_order;

-- ── 0b. BRANDS ───────────────────────────────────────────────
INSERT INTO brands (name, slug, is_active) VALUES
  ('Remak',      'remak',      true),
  ('Rockwool',   'rockwool',   true),
  ('Acoustiblok','acoustiblok',true),
  ('Remak SoundOFF', 'remak-soundoff', true)
ON CONFLICT (slug) DO NOTHING;


-- ── HELPER: category & brand id lookups ─────────────────────
-- (used inline below via sub-select)


-- ============================================================
-- A. CÁCH ÂM (bông khoáng, bông thủy tinh, panel, barrier)
-- ============================================================

INSERT INTO products (sku,name,slug,description,short_description,
  category_id,brand_id,price,original_price,stock_quantity,stock_status,
  images,attributes,is_featured,is_active,
  meta_title,meta_description,meta_keywords)
VALUES

-- A1. Bông Khoáng Rockwool Thái Lan dạng kiện
('RMKRW-KIEN',
 'Bông Khoáng Rockwool Thái Lan Dạng Kiện — Cách Âm Cách Nhiệt',
 'bong-khoang-rockwool-thai-lan-dang-kien',
 $$<h2>Bông Khoáng Rockwool Thái Lan dạng kiện</h2>
<p>Sản phẩm bông khoáng (Mineral Wool / Rock Wool) dạng kiện nhập khẩu trực tiếp từ Thái Lan, đóng gói 4–6 tấm/kiện. Cấu trúc sợi khoáng mật độ cao giúp hấp thụ âm thanh và ngăn chặn nhiệt hiệu quả vượt trội.</p>
<h2>Thông số kỹ thuật</h2>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Tỷ trọng</td><td>40 / 60 / 80 / 100 / 120 kg/m³</td></tr>
<tr><td>Độ dày</td><td>50 mm – 100 mm</td></tr>
<tr><td>Kích thước</td><td>600 × 1200 mm / tấm</td></tr>
<tr><td>Hệ số hút âm NRC</td><td>≈ 1,0</td></tr>
<tr><td>Điểm nóng chảy</td><td>&gt; 1000°C</td></tr>
<tr><td>Tiêu chuẩn cháy</td><td>Cấp A1 (không cháy)</td></tr>
</tbody>
</table>$$,
 'Bông khoáng Rockwool Thái Lan dạng kiện: NRC ≈ 1,0; chống cháy A1; chịu nóng chảy > 1000°C. Tỷ trọng 40–120 kg/m³.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='rockwool' LIMIT 1),
 510000, 680000, 2000, 'in_stock',
 '["https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg"]'::jsonb,
 '{"Tỷ trọng":"40 – 120 kg/m³","Độ dày":"50 – 100 mm","Kích thước tấm":"600 × 1200 mm","Hệ số hút âm NRC":"≈ 1,0","Chịu nhiệt":"Điểm nóng chảy > 1000°C","Tiêu chuẩn cháy":"Cấp A1","unit":"m²"}'::jsonb,
 true, true,
 'Bông Khoáng Rockwool Thái Lan Dạng Kiện | tieuam.com',
 'Bông khoáng Rockwool Thái Lan dạng kiện: NRC ≈ 1,0, chống cháy A1, tỷ trọng 40–120 kg/m³. Giao hàng toàn quốc.',
 'bong khoang rockwool, mineral wool, cach am cach nhiet, bong khoang thai lan'),

-- A2. Bông Khoáng Rockwool Thái Lan dạng cuộn
('RMKRW-CUON',
 'Bông Khoáng Rockwool Thái Lan Dạng Cuộn',
 'bong-khoang-rockwool-thai-lan-dang-cuon',
 $$<h2>Bông Khoáng Rockwool dạng cuộn</h2>
<p>Bông khoáng Rockwool dạng cuộn — linh hoạt, dễ thi công cho trần thạch cao, vách nhẹ. Cuộn rộng 600–1200mm, bọc mặt nhôm tùy chọn.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Tỷ trọng</td><td>32 / 40 / 60 kg/m³</td></tr>
<tr><td>Độ dày</td><td>50 mm – 100 mm</td></tr>
<tr><td>Chiều rộng cuộn</td><td>600 mm – 1200 mm</td></tr>
<tr><td>Hệ số hút âm NRC</td><td>≈ 0,95</td></tr>
<tr><td>Tiêu chuẩn cháy</td><td>Cấp A1</td></tr>
</tbody>
</table>$$,
 'Bông khoáng Rockwool dạng cuộn: linh hoạt cho thi công trần thạch cao và vách nhẹ. NRC ≈ 0,95. Chống cháy A1.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='rockwool' LIMIT 1),
 545000, 720000, 1500, 'in_stock',
 '["https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg"]'::jsonb,
 '{"Tỷ trọng":"32 – 60 kg/m³","Độ dày":"50 – 100 mm","Dạng cuộn":"Rộng 600 – 1200 mm","Hệ số hút âm NRC":"≈ 0,95","Tiêu chuẩn cháy":"Cấp A1","unit":"m²"}'::jsonb,
 true, true,
 'Bông Khoáng Rockwool Dạng Cuộn | tieuam.com',
 'Bông khoáng Rockwool dạng cuộn: NRC 0,95, chống cháy A1, tỷ trọng 32–60 kg/m³.',
 'bong khoang cuon, rockwool cuon, cach am tran thach cao'),

-- A3. Kiện Bông Khoáng Remak Rockwool
('RMKRW-KIEN-R',
 'Kiện Bông Khoáng Remak® Rockwool — Tiết Kiệm Thân Thiện',
 'kien-bong-khoang-remak-rockwool',
 $$<h2>Kiện Bông Khoáng Remak® Rockwool</h2>
<p>Kiện bông khoáng chính hãng Remak® — đóng gói 4 tấm/kiện, tối ưu chi phí vận chuyển cho dự án lớn. Sản xuất theo tiêu chuẩn ISO 9001, đạt chứng nhận chống cháy QCVN 06:2022/BXD.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Tỷ trọng</td><td>40 / 60 / 80 / 100 kg/m³</td></tr>
<tr><td>Độ dày</td><td>50 / 75 / 100 mm</td></tr>
<tr><td>Kích thước tấm</td><td>600 × 1200 mm</td></tr>
<tr><td>Đóng gói</td><td>4 tấm/kiện</td></tr>
<tr><td>Hệ số hút âm NRC</td><td>0,90 – 0,95</td></tr>
<tr><td>Tiêu chuẩn cháy</td><td>Cấp A1 (QCVN 06:2022)</td></tr>
</tbody>
</table>$$,
 'Kiện bông khoáng Remak® Rockwool 4 tấm/kiện. Tỷ trọng 40–100 kg/m³. NRC 0,90–0,95. Chống cháy A1 QCVN. Tối ưu cho dự án lớn.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 365000, 480000, 3000, 'in_stock',
 '["https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg"]'::jsonb,
 '{"Tỷ trọng":"40 – 100 kg/m³","Độ dày":"50 / 75 / 100 mm","Kích thước tấm":"600 × 1200 mm","Đóng gói":"4 tấm/kiện","Hệ số hút âm NRC":"0,90 – 0,95","Tiêu chuẩn cháy":"Cấp A1 (QCVN 06:2022)","unit":"m²"}'::jsonb,
 true, true,
 'Kiện Bông Khoáng Remak® Rockwool | tieuam.com',
 'Kiện bông khoáng Remak® Rockwool 4 tấm/kiện: NRC 0,90–0,95, A1, tỷ trọng 40–100 kg/m³.',
 'kien bong khoang, remak rockwool, bong khoang gia re, cach am du an'),

-- A4. Bông Khoáng dạng Ống Remak
('RMKRW-ONG',
 'Bông Khoáng Dạng Ống Remak Rockwool — Bảo Ôn Đường Ống',
 'bong-khoang-dang-ong-remak-rockwool',
 $$<h2>Bông Khoáng dạng Ống Remak Rockwool</h2>
<p>Sản phẩm bông khoáng ép định hình theo hình ống, chuyên dùng bảo ôn đường ống nước nóng, hơi nước, đường ống công nghiệp. Chịu nhiệt đến 650°C.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Đường kính trong</td><td>15 – 500 mm</td></tr>
<tr><td>Bề dày lớp bảo ôn</td><td>30 – 100 mm</td></tr>
<tr><td>Tỷ trọng</td><td>100 – 120 kg/m³</td></tr>
<tr><td>Chịu nhiệt tối đa</td><td>650°C</td></tr>
<tr><td>Tiêu chuẩn cháy</td><td>Cấp A1</td></tr>
<tr><td>Chiều dài đoạn</td><td>1000 mm</td></tr>
</tbody>
</table>$$,
 'Bông khoáng dạng ống Remak Rockwool: bảo ôn đường ống công nghiệp, chịu nhiệt 650°C, đường kính 15–500mm, chống cháy A1.',
 (SELECT id FROM categories WHERE slug='bao-on-lanh' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 500000, 650000, 500, 'in_stock',
 '["https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg"]'::jsonb,
 '{"Đường kính trong":"15 – 500 mm","Bề dày bảo ôn":"30 – 100 mm","Tỷ trọng":"100 – 120 kg/m³","Chịu nhiệt":"650°C","Tiêu chuẩn cháy":"Cấp A1","Chiều dài đoạn":"1000 mm","unit":"cái"}'::jsonb,
 false, true,
 'Bông Khoáng Dạng Ống Remak Rockwool — Bảo Ôn Đường Ống | tieuam.com',
 'Bông khoáng dạng ống Remak: bảo ôn đường ống công nghiệp chịu nhiệt 650°C, đường kính 15–500mm.',
 'bong khoang ong, bao on duong ong, rockwool ong, chiu nhiet 650 do'),

-- A5. Bông Thủy Tinh Remak Glasswool
('RMKGW-CUON',
 'Bông Thủy Tinh Remak® Glasswool — Chống Cháy Lý Tưởng',
 'bong-thuy-tinh-remak-glasswool',
 $$<h2>Bông Thủy Tinh Remak® Glasswool</h2>
<p>Bông thủy tinh (Glass Wool) Remak® — sợi kính mảnh, trọng lượng nhẹ, dễ thi công cho trần thạch cao và vách nhẹ. Chống cháy cấp A, kháng ẩm 98,5%.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Tỷ trọng</td><td>12 / 24 / 32 kg/m³</td></tr>
<tr><td>Độ dày</td><td>25 / 50 mm</td></tr>
<tr><td>Nhiệt độ hoạt động</td><td>–4°C đến +350°C (không bọc nhôm)</td></tr>
<tr><td>Nhiệt độ (có bọc nhôm)</td><td>–4°C đến +120°C</td></tr>
<tr><td>Kháng ẩm</td><td>98,5%</td></tr>
<tr><td>Tiêu chuẩn cháy</td><td>Cấp A (không cháy)</td></tr>
</tbody>
</table>$$,
 'Bông thủy tinh Remak® Glasswool: chống cháy cấp A, kháng ẩm 98,5%, hoạt động –4°C đến 350°C. Tỷ trọng 12–32 kg/m³.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 400000, 530000, 1000, 'in_stock',
 '["https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg"]'::jsonb,
 '{"Tỷ trọng":"12 / 24 / 32 kg/m³","Độ dày":"25 / 50 mm","Nhiệt độ (không nhôm)":"–4°C đến +350°C","Nhiệt độ (có nhôm)":"–4°C đến +120°C","Kháng ẩm":"98,5%","Tiêu chuẩn cháy":"Cấp A","unit":"m²"}'::jsonb,
 true, true,
 'Bông Thủy Tinh Remak® Glasswool — Chống Cháy | tieuam.com',
 'Bông thủy tinh Remak® Glasswool chống cháy cấp A, kháng ẩm 98,5%, hoạt động –4°C đến 350°C.',
 'bong thuy tinh, glasswool, remak glasswool, cach am cach nhiet'),

-- A6. Bông Thủy Tinh dạng Ống Remak
('RMKGW-ONG',
 'Bông Thủy Tinh Dạng Ống Remak — Vật Liệu Bảo Ôn Đường Ống',
 'bong-thuy-tinh-dang-ong-remak',
 $$<h2>Bông Thủy Tinh dạng Ống Remak</h2>
<p>Bông thủy tinh định hình dạng ống, chuyên dùng bảo ôn đường ống điều hoà, đường ống lạnh công nghiệp. Nhẹ, dễ lắp, bọc mặt nhôm.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Đường kính trong</td><td>15 – 200 mm</td></tr>
<tr><td>Bề dày bảo ôn</td><td>25 / 50 mm</td></tr>
<tr><td>Nhiệt độ tối đa</td><td>350°C</td></tr>
<tr><td>Chiều dài đoạn</td><td>1000 mm</td></tr>
<tr><td>Mặt bọc</td><td>Nhôm hoặc không</td></tr>
</tbody>
</table>$$,
 'Bông thủy tinh dạng ống Remak: bảo ôn đường ống điều hoà, đường kính 15–200mm, nhiệt độ đến 350°C, bọc mặt nhôm.',
 (SELECT id FROM categories WHERE slug='bao-on-lanh' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 350000, 450000, 300, 'in_stock',
 '["https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg"]'::jsonb,
 '{"Đường kính trong":"15 – 200 mm","Bề dày bảo ôn":"25 / 50 mm","Nhiệt độ tối đa":"350°C","Chiều dài":"1000 mm","Mặt bọc":"Nhôm hoặc không","unit":"cái"}'::jsonb,
 false, true,
 'Bông Thủy Tinh Dạng Ống Remak — Bảo Ôn Đường Ống | tieuam.com',
 'Bông thủy tinh dạng ống Remak: bảo ôn đường ống điều hoà, đường kính 15–200mm.',
 'bong thuy tinh ong, bao on dieu hoa, glasswool ong'),

-- A7. Tấm Bông Thủy Tinh Remak
('RMKGW-TAM',
 'Tấm Bông Thủy Tinh Remak® — Cách Âm Chống Cháy Tuyệt Hảo',
 'tam-bong-thuy-tinh-remak',
 $$<h2>Tấm Bông Thủy Tinh Remak®</h2>
<p>Tấm bông thủy tinh Remak® định hình cứng, dùng cho trần treo, tường vách ngoài. Nhẹ hơn bông khoáng, dễ cắt, bề mặt phẳng mịn.</p>$$,
 'Tấm bông thủy tinh Remak® định hình cứng: cách âm cách nhiệt, chống cháy A, nhẹ, dùng cho trần treo và vách ngoài.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 500000, 650000, 600, 'in_stock',
 '["https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg"]'::jsonb,
 '{"Loại":"Định hình cứng","Tỷ trọng":"32 – 48 kg/m³","Độ dày":"25 / 50 mm","Tiêu chuẩn cháy":"Cấp A","unit":"m²"}'::jsonb,
 false, true,
 'Tấm Bông Thủy Tinh Remak® — Cách Âm Chống Cháy | tieuam.com',
 'Tấm bông thủy tinh Remak® cứng định hình: cách âm chống cháy A, nhẹ, dùng trần treo vách ngoài.',
 'tam bong thuy tinh, glasswool tam, cach am chong chay'),

-- A8. Tấm Tường Cản Âm Remak SoundOFF Barrier
('RMKSB-BARRIER',
 'Tấm Tường Cản Âm Remak® SoundOFF Barrier — STC 43 dB',
 'tam-tuong-can-am-remak-soundoff-barrier',
 $$<h2>Tấm Tường Cản Âm Remak® SoundOFF Barrier</h2>
<p>Tấm cản âm hai lớp: lõi cao su đặc biệt ép giữa hai lớp xi măng sợi cellulose. Trọng lượng khối lớn (19 kg/m²) tạo rào cản vật lý ngăn âm thanh truyền qua tường và sàn.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Khối lượng</td><td>19 kg/m² (dày 15mm)</td></tr>
<tr><td>Chỉ số cách âm STC</td><td>43 dB</td></tr>
<tr><td>Độ dày</td><td>15 / 20 / 25 / 28 mm</td></tr>
<tr><td>Tiêu chuẩn cháy</td><td>Cấp A2</td></tr>
<tr><td>Kích thước tấm</td><td>1200 × 2400 mm</td></tr>
<tr><td>Thành phần</td><td>Lõi cao su EVA + ép xi măng sợi</td></tr>
</tbody>
</table>$$,
 'Tấm cản âm Remak® SoundOFF Barrier: STC 43 dB, 19 kg/m², chống cháy A2. Kích thước 1200×2400mm. Giảm tiếng ồn tường, sàn hiệu quả.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak-soundoff' LIMIT 1),
 850000, 1100000, 200, 'in_stock',
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Khối lượng":"19 kg/m² (dày 15mm)","Chỉ số cách âm STC":"43 dB","Độ dày":"15 / 20 / 25 / 28 mm","Tiêu chuẩn cháy":"Cấp A2","Kích thước":"1200 × 2400 mm","Thành phần":"Lõi cao su EVA + xi măng sợi","unit":"tấm"}'::jsonb,
 true, true,
 'Tấm Cản Âm Remak® SoundOFF Barrier STC 43 dB | tieuam.com',
 'Tấm cản âm Remak® SoundOFF Barrier: STC 43 dB, 19 kg/m², chống cháy A2, kích thước 1200×2400mm.',
 'tam can am, soundoff barrier, STC 43dB, cach am tuong san'),

-- A9. Tấm Cách Âm Tường Siêu Nhẹ Remak Ultralight
('RMKUL-PANEL',
 'Tấm Cách Âm Tường & Sàn Siêu Nhẹ Remak® Ultralight XPS Panel',
 'tam-cach-am-tuong-sieu-nhe-remak-ultralight',
 $$<h2>Tấm Cách Âm Siêu Nhẹ Remak® Ultralight XPS Panel</h2>
<p>Tấm sandwich: lõi XPS cứng ép giữa hai lớp vật liệu âm học chuyên dụng. Siêu nhẹ (chỉ 4–6 kg/tấm), dễ thi công, không cần kết cấu phụ. Phù hợp căn hộ, văn phòng co-working.</p>$$,
 'Tấm cách âm siêu nhẹ Remak® Ultralight: lõi XPS + lớp âm học, 4–6 kg/tấm. Dễ thi công cho căn hộ, văn phòng.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 1100000, 1450000, 150, 'in_stock',
 '["https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Loại":"Sandwich XPS + âm học","Khối lượng":"4 – 6 kg/tấm","Độ dày":"15 / 20 / 25 mm","Kích thước":"600 × 1200 mm","Ứng dụng":"Tường, sàn căn hộ, văn phòng","unit":"tấm"}'::jsonb,
 false, true,
 'Tấm Cách Âm Siêu Nhẹ Remak® Ultralight XPS | tieuam.com',
 'Tấm cách âm siêu nhẹ Remak Ultralight XPS Panel: dễ thi công, 4–6 kg/tấm, dùng cho tường sàn căn hộ.',
 'tam cach am sieu nhe, ultralight, XPS panel cach am'),

-- A10. Cabin Cách Âm EasyPod
('CABIN-EASYPOD',
 'Cabin Cách Âm EasyPod — Giải Pháp Âm Thanh Tiện Lợi',
 'cabin-cach-am-easypod',
 $$<h2>Cabin Cách Âm EasyPod</h2>
<p>Cabin cách âm EasyPod dành cho cá nhân — thiết kế nhỏ gọn, lắp ráp nhanh, phù hợp văn phòng, phòng làm việc tại nhà. Giảm tạp âm, tạo không gian tập trung tuyệt đối.</p>$$,
 'Cabin cách âm EasyPod: nhỏ gọn, lắp ráp nhanh cho 1 người. Phù hợp văn phòng, WFH. Giảm tạp âm hiệu quả.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 50000000, 72000000, 10, 'in_stock',
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Dung tích":"1 người","Kích thước ngoài":"1.2 × 1.2 × 2.3 m","Cách âm":"STC ≥ 35 dB","Thông gió":"Quạt im lặng tích hợp","Ánh sáng":"LED tích hợp","Lắp ráp":"Không cần keo, bulong","unit":"bộ"}'::jsonb,
 false, true,
 'Cabin Cách Âm EasyPod — 1 Người | tieuam.com',
 'Cabin cách âm EasyPod cho 1 người: STC ≥ 35 dB, thông gió, LED, lắp ráp nhanh không cần công cụ.',
 'cabin cach am, easypod, phong cach am mini, office pod'),

-- A11. Cabin Cách Âm Silence Booth
('CABIN-SILENCE',
 'Cabin Cách Âm Silence Booth — Phòng Thu Di Động',
 'cabin-cach-am-silence-booth',
 $$<h2>Cabin Cách Âm Silence Booth</h2>
<p>Cabin cách âm Silence Booth — phòng thu chuẩn chuyên nghiệp di động. Dành cho studio thu âm, livestream, họp hội đồng kín tiếng. STC ≥ 45 dB.</p>$$,
 'Cabin cách âm Silence Booth: STC ≥ 45 dB, dành cho studio thu âm và họp chuyên nghiệp. Di động, lắp ráp không cần phá tường.',
 (SELECT id FROM categories WHERE slug='cach-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 80000000, 120000000, 5, 'in_stock',
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Dung tích":"2–4 người","Cách âm":"STC ≥ 45 dB","Thông gió":"Hệ thống tuần hoàn kín","Ánh sáng":"LED dimmer","Kết nối":"Cổng điện, USB, LAN","unit":"bộ"}'::jsonb,
 false, true,
 'Cabin Cách Âm Silence Booth — Studio Di Động | tieuam.com',
 'Cabin cách âm Silence Booth: STC ≥ 45 dB, studio thu âm di động cho 2–4 người.',
 'cabin cach am, silence booth, phong thu di dong, studio mini')

ON CONFLICT (slug) DO UPDATE SET
  name              = EXCLUDED.name,
  description       = EXCLUDED.description,
  short_description = EXCLUDED.short_description,
  price             = EXCLUDED.price,
  original_price    = EXCLUDED.original_price,
  attributes        = EXCLUDED.attributes,
  meta_title        = EXCLUDED.meta_title,
  meta_description  = EXCLUDED.meta_description,
  meta_keywords     = EXCLUDED.meta_keywords,
  is_featured       = EXCLUDED.is_featured,
  updated_at        = CURRENT_TIMESTAMP;


-- ============================================================
-- B. CÁCH NHIỆT (XPS, EPS, PE)
-- ============================================================

INSERT INTO products (sku,name,slug,description,short_description,
  category_id,brand_id,price,original_price,stock_quantity,stock_status,
  images,attributes,is_featured,is_active,
  meta_title,meta_description,meta_keywords)
VALUES

-- B1. Xốp XPS Remak
('CN-XPS-RMK',
 'Xốp XPS Remak® — Cách Nhiệt Chống Thấm Tuyệt Hảo',
 'xop-xps-remak-cach-nhiet-chong-tham',
 $$<h2>Xốp XPS Remak® (Extruded Polystyrene)</h2>
<p>Tấm xốp XPS ép đùn kín khí — cách nhiệt vượt trội, chống thấm tuyệt đối, chịu tải trọng cao. Ứng dụng cho mái bằng, sàn bê tông, tường tầng hầm, kho lạnh.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th><th>Tiêu chuẩn</th></tr></thead>
<tbody>
<tr><td>Tỷ trọng</td><td>28 / 30 / 32 / 35 / 38 kg/m³</td><td>—</td></tr>
<tr><td>Độ dày</td><td>25 / 40 / 50 / 100 mm</td><td>—</td></tr>
<tr><td>Hệ số dẫn nhiệt λ</td><td>≤ 0,030 W/m·K</td><td>EN 12667</td></tr>
<tr><td>Cường độ nén</td><td>250 – 500 kPa</td><td>ISO 844</td></tr>
<tr><td>Cường độ uốn</td><td>≥ 200 kPa</td><td>—</td></tr>
<tr><td>Hút ẩm</td><td>&lt; 1%</td><td>EN 12086</td></tr>
<tr><td>Nhiệt độ hoạt động</td><td>–60°C đến +75°C</td><td>—</td></tr>
</tbody>
</table>$$,
 'Xốp XPS Remak®: λ ≤ 0,030 W/m·K, nén 250–500 kPa, hút ẩm < 1%, hoạt động –60°C đến +75°C. Tỷ trọng 28–38 kg/m³.',
 (SELECT id FROM categories WHERE slug='cach-nhiet' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 95000, 130000, 2000, 'in_stock',
 '["https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Tỷ trọng":"28 – 38 kg/m³","Độ dày":"25 / 40 / 50 / 100 mm","Hệ số dẫn nhiệt λ":"≤ 0,030 W/m·K","Cường độ nén":"250 – 500 kPa","Hút ẩm":"< 1%","Nhiệt độ":"–60°C đến +75°C","unit":"m²"}'::jsonb,
 true, true,
 'Xốp XPS Remak® — Cách Nhiệt Chống Thấm | tieuam.com',
 'Xốp XPS Remak® λ ≤ 0,030 W/m·K, nén 250–500 kPa, hút ẩm < 1%. Dùng mái bằng, sàn bê tông, tầng hầm.',
 'xop XPS, cach nhiet XPS, chong tham mai bang, remak XPS'),

-- B2. Xốp EPS
('CN-EPS-RMK',
 'Xốp EPS — Cách Nhiệt Cách Âm Nhẹ Đa Năng',
 'xop-eps-cach-nhiet-cach-am',
 $$<h2>Xốp EPS (Expanded Polystyrene)</h2>
<p>Xốp EPS (foam bọt trắng) dạng tấm — nhẹ, giá tốt, dễ cắt định hình. Dùng cách nhiệt mái, tường, sàn nhà kho; lót dưới sàn epoxy; đóng gói hàng dễ vỡ.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Tỷ trọng</td><td>10 / 15 / 20 / 25 kg/m³</td></tr>
<tr><td>Độ dày</td><td>25 / 50 / 75 / 100 mm</td></tr>
<tr><td>Hệ số dẫn nhiệt λ</td><td>0,033 – 0,040 W/m·K</td></tr>
<tr><td>Nhiệt độ sử dụng</td><td>–40°C đến +70°C</td></tr>
</tbody>
</table>$$,
 'Xốp EPS nhẹ đa năng: λ 0,033–0,040 W/m·K, tỷ trọng 10–25 kg/m³, dày 25–100mm. Cách nhiệt mái, sàn, tường, đóng gói.',
 (SELECT id FROM categories WHERE slug='cach-nhiet' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 28000, 40000, 5000, 'in_stock',
 '["https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Tỷ trọng":"10 – 25 kg/m³","Độ dày":"25 / 50 / 75 / 100 mm","Hệ số dẫn nhiệt λ":"0,033 – 0,040 W/m·K","Nhiệt độ":"–40°C đến +70°C","unit":"m²"}'::jsonb,
 false, true,
 'Xốp EPS — Cách Nhiệt Cách Âm Nhẹ | tieuam.com',
 'Xốp EPS λ 0,033–0,040 W/m·K, nhẹ 10–25 kg/m³, dùng cách nhiệt mái sàn tường và đóng gói.',
 'xop EPS, foam trang, cach nhiet nhe, xop cach am'),

-- B3. Xốp PE
('CN-PE-RMK',
 'Xốp PE — Cách Nhiệt Cách Âm Chống Sốc Hiệu Quả',
 'xop-pe-cach-nhiet-cach-am-chong-soc',
 $$<h2>Xốp PE (Polyethylene Foam)</h2>
<p>Xốp PE có cấu trúc tế bào kín — mềm dẻo, đàn hồi tốt. Dùng lót sàn (underlay), bọc gói hàng, cách nhiệt đường ống lạnh nhỏ, lót tường phòng trẻ em.</p>$$,
 'Xốp PE mềm dẻo: tế bào kín, đàn hồi tốt, dùng lót sàn, bọc gói hàng, cách nhiệt đường ống lạnh.',
 (SELECT id FROM categories WHERE slug='cach-nhiet' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 75000, 100000, 2000, 'in_stock',
 '["https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Loại":"Tế bào kín (Closed-cell)","Tỷ trọng":"20 – 45 kg/m³","Độ dày":"5 / 10 / 20 / 50 mm","Đặc tính":"Đàn hồi, chống sốc, kháng ẩm","unit":"m²"}'::jsonb,
 false, true,
 'Xốp PE — Cách Nhiệt Chống Sốc | tieuam.com',
 'Xốp PE tế bào kín: đàn hồi, chống sốc, dùng lót sàn, bọc gói hàng, cách nhiệt đường ống lạnh.',
 'xop PE, polyethylene foam, lot san, chong soc'),

-- B4. Tấm Cách Nhiệt Cát Tường
('CN-CAT-TUONG',
 'Tấm Cách Nhiệt Cát Tường — Số 1 Về Cách Nhiệt Cách Âm',
 'tam-cach-nhiet-cat-tuong',
 $$<h2>Tấm Cách Nhiệt Cát Tường</h2>
<p>Tấm cách nhiệt cát tường (EPS + vữa chuyên dụng) — hệ thống ETICS/EIFS cho tường ngoài nhà phố, chung cư. Cắt giảm tải nhiệt mùa hè, tiết kiệm điện điều hoà đến 35%.</p>$$,
 'Tấm cách nhiệt cát tường (ETICS/EIFS): tiết kiệm điện đến 35%, cách âm tường ngoài, bền 20–30 năm.',
 (SELECT id FROM categories WHERE slug='cach-nhiet' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 1550000, 2200000, 100, 'in_stock',
 '["https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Hệ thống":"ETICS/EIFS","Tiết kiệm điện":"Đến 35%","Kích thước":"600 × 1200 mm","Độ dày":"60 / 80 / 100 mm","Tuổi thọ":"20 – 30 năm","unit":"m²"}'::jsonb,
 false, true,
 'Tấm Cách Nhiệt Cát Tường ETICS/EIFS | tieuam.com',
 'Tấm cách nhiệt cát tường ETICS/EIFS: tiết kiệm điện 35%, cách âm tường ngoài, tuổi thọ 20–30 năm.',
 'cat tuong, ETICS, EIFS, cach nhiet tuong ngoai, tiet kiem dien')

ON CONFLICT (slug) DO UPDATE SET
  name              = EXCLUDED.name,
  description       = EXCLUDED.description,
  short_description = EXCLUDED.short_description,
  price             = EXCLUDED.price,
  original_price    = EXCLUDED.original_price,
  attributes        = EXCLUDED.attributes,
  meta_title        = EXCLUDED.meta_title,
  meta_description  = EXCLUDED.meta_description,
  meta_keywords     = EXCLUDED.meta_keywords,
  is_featured       = EXCLUDED.is_featured,
  updated_at        = CURRENT_TIMESTAMP;


-- ============================================================
-- C. TIÊU ÂM (mút, gỗ, len gỗ, sonic)
-- ============================================================

INSERT INTO products (sku,name,slug,description,short_description,
  category_id,brand_id,price,original_price,stock_quantity,stock_status,
  images,attributes,is_featured,is_active,
  meta_title,meta_description,meta_keywords)
VALUES

-- C1. Mút Phẳng Tiêu Âm
('TA-MUT-PHANG',
 'Mút Phẳng Tiêu Âm Remak® — Công Nghệ Vi Thủng NRC 0,98',
 'mut-phang-tieu-am-remak',
 $$<h2>Mút Phẳng Tiêu Âm Remak®</h2>
<p>Mút phẳng tiêu âm công nghệ vi thủng tiên tiến — hấp thụ âm thanh diện rộng, NRC đạt 0,98. Màu trắng hoặc xám chuột, dễ lắp tường/trần bằng keo hoặc đinh.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Tỷ trọng</td><td>K15 / K25 / K30 / K35 (≤ 35 kg/m³)</td></tr>
<tr><td>Độ dày</td><td>10 / 20 / 30 / 50 mm</td></tr>
<tr><td>Kích thước tấm</td><td>1500 × 1900 mm hoặc 1600 × 2000 mm</td></tr>
<tr><td>Hệ số hút âm NRC</td><td>Lên đến 0,98</td></tr>
<tr><td>Màu sắc</td><td>Trắng, xám chuột</td></tr>
</tbody>
</table>$$,
 'Mút phẳng tiêu âm Remak® NRC đến 0,98: tỷ trọng K15–K35, dày 10–50mm, kích thước 1500×1900mm. Trắng/xám chuột.',
 (SELECT id FROM categories WHERE slug='tieu-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 45000, 65000, 3000, 'in_stock',
 '["https://www.tieuam.com/images/products/2016/06/24/resized/mut-phang_thumb_1466732490.jpg"]'::jsonb,
 '{"Tỷ trọng":"K15 – K35 (≤ 35 kg/m³)","Độ dày":"10 / 20 / 30 / 50 mm","Kích thước":"1500 × 1900 mm","Hệ số hút âm NRC":"Lên đến 0,98","Màu sắc":"Trắng, xám chuột","unit":"m²"}'::jsonb,
 true, true,
 'Mút Phẳng Tiêu Âm Remak® NRC 0,98 | tieuam.com',
 'Mút phẳng tiêu âm Remak® NRC đến 0,98: K15–K35, dày 10–50mm, 1500×1900mm, màu trắng/xám.',
 'mut phang tieu am, mut tieu am NRC 0.98, tieu am phong thu'),

-- C2. Mút Kim Tự Tháp
('TA-MUT-KTT',
 'Mút Kim Tự Tháp Tiêu Âm — Tần Số Trung Cao',
 'mut-kim-tu-thap-tieu-am',
 $$<h2>Mút Kim Tự Tháp Tiêu Âm</h2>
<p>Mút tiêu âm hình kim tự tháp — cấu trúc gai xen kẽ giúp tán xạ và hấp thụ âm tần trung-cao hiệu quả. Phổ biến trong phòng thu, studio tại nhà, phòng livestream.</p>$$,
 'Mút kim tự tháp tiêu âm: tán xạ và hấp thụ âm tần trung-cao, NRC ≈ 0,85. Dùng cho phòng thu, studio, livestream.',
 (SELECT id FROM categories WHERE slug='tieu-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 40000, 55000, 5000, 'in_stock',
 '["https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg"]'::jsonb,
 '{"Dạng":"Gai kim tự tháp","Tỷ trọng":"K20 – K30","Độ dày":"30 / 50 mm (kể cả gai)","Hệ số hút âm NRC":"≈ 0,85","Kích thước":"500 × 500 mm","Màu sắc":"Đen, xám, xanh, đỏ","unit":"tấm"}'::jsonb,
 false, true,
 'Mút Kim Tự Tháp Tiêu Âm | tieuam.com',
 'Mút kim tự tháp tiêu âm NRC ≈ 0,85: tán xạ âm tần trung-cao, dùng phòng thu, studio, livestream.',
 'mut kim tu thap, pyramid foam, tieu am studio, mut gai'),

-- C3. Mút Trứng Tiêu Âm
('TA-MUT-TRUNG',
 'Mút Trứng Tiêu Âm — Phổ Tán Rộng',
 'mut-trung-tieu-am',
 $$<h2>Mút Trứng Tiêu Âm</h2>
<p>Mút tiêu âm hình trứng (egg crate foam) — phổ tán rộng tần số 500Hz–8000Hz. Giải pháp phổ biến cho phòng thu nghiệp dư, karaoke gia đình, studio podcast.</p>$$,
 'Mút trứng tiêu âm NRC ≈ 0,80: phổ tán 500Hz–8000Hz, dùng phòng thu karaoke, podcast. Nhiều màu.',
 (SELECT id FROM categories WHERE slug='tieu-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 170000, 230000, 2000, 'in_stock',
 '["https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg"]'::jsonb,
 '{"Dạng":"Hình trứng (Egg Crate)","Độ dày tổng":"40 / 60 mm","Tần số xử lý":"500 Hz – 8000 Hz","NRC":"≈ 0,80","Kích thước":"1000 × 2000 mm","unit":"tấm"}'::jsonb,
 false, true,
 'Mút Trứng Tiêu Âm | tieuam.com',
 'Mút trứng tiêu âm NRC ≈ 0,80: phổ tán 500Hz–8000Hz, dùng phòng thu karaoke, studio podcast.',
 'mut trung tieu am, egg crate foam, tieu am karaoke'),

-- C4. Mút Góc Tiêu Âm Bass Trap
('TA-MUT-BASS',
 'Mút Góc Tiêu Âm Bass Trap — Xử Lý Âm Trầm',
 'mut-goc-tieu-am-bass-trap',
 $$<h2>Mút Góc Tiêu Âm Bass Trap</h2>
<p>Bass trap đặt góc phòng — hấp thụ âm trầm (bass frequencies 80–300Hz) tích tụ ở góc tường, giúp cân bằng âm thanh trong phòng thu và phòng nghe nhạc.</p>$$,
 'Bass trap góc phòng: xử lý âm trầm 80–300Hz, đặt góc tường, dành cho phòng thu và phòng nghe nhạc cao cấp.',
 (SELECT id FROM categories WHERE slug='tieu-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 280000, 380000, 500, 'in_stock',
 '["https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg"]'::jsonb,
 '{"Ứng dụng":"Góc phòng (bass trap)","Tần số xử lý":"80 – 300 Hz","Kích thước":"300 × 300 × 600 mm","Tỷ trọng":"K35 – K50","Màu":"Đen, xám","unit":"cặp"}'::jsonb,
 false, true,
 'Mút Góc Tiêu Âm Bass Trap | tieuam.com',
 'Bass trap góc phòng: xử lý âm trầm 80–300Hz, dành cho phòng thu và phòng nghe nhạc.',
 'bass trap, mut goc tieu am, xu ly am tram, phong thu'),

-- C5. Gỗ Tiêu Âm Đục Lỗ
('TA-GO-DUCLO',
 'Gỗ Tiêu Âm Đục Lỗ — Quản Lý Âm Thanh Tinh Tế',
 'go-tieu-am-duc-lo',
 $$<h2>Gỗ Tiêu Âm Đục Lỗ (Perforated Wood Acoustic Panel)</h2>
<p>Tấm gỗ tiêu âm đục lỗ tròn hoặc vuông — kết hợp bông khoáng phía sau. Hấp thụ âm tần trung-thấp, thẩm mỹ cao, phù hợp hội trường, văn phòng, nhà hàng.</p>$$,
 'Gỗ tiêu âm đục lỗ: hấp thụ âm tần trung-thấp, kết hợp bông khoáng phía sau. Thẩm mỹ cao cho hội trường, văn phòng.',
 (SELECT id FROM categories WHERE slug='tieu-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 245000, 340000, 500, 'in_stock',
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Vật liệu":"Gỗ MDF/HDF đục lỗ","Độ dày":"12 / 15 / 18 mm","Kích thước":"600 × 1200 mm","Lớp sau":"Bông khoáng 50mm","Tần số xử lý":"250 Hz – 4000 Hz","unit":"m²"}'::jsonb,
 false, true,
 'Gỗ Tiêu Âm Đục Lỗ | tieuam.com',
 'Gỗ tiêu âm đục lỗ: hấp thụ tần trung-thấp, kết hợp bông khoáng, thẩm mỹ cao cho hội trường văn phòng.',
 'go tieu am duc lo, perforated wood, acoustic panel go'),

-- C6. Gỗ Tiêu Âm Fineline Slats Acoustic
('TA-GO-FINELINE',
 'Gỗ Tiêu Âm Fineline Slats Acoustic — Tiêu Âm Vượt Trội',
 'go-tieu-am-fineline-slats-acoustic',
 $$<h2>Gỗ Tiêu Âm Fineline Slats Acoustic</h2>
<p>Tấm gỗ tiêu âm dạng thanh rãnh mảnh (Fineline Slats) — thiết kế Bắc Âu sang trọng. Lớp nỉ âm thanh phía sau hấp thụ và tán xạ sóng âm. Phù hợp phòng khách cao cấp, văn phòng giám đốc, lobby khách sạn.</p>$$,
 'Gỗ tiêu âm Fineline Slats Acoustic: thanh rãnh mảnh phong cách Bắc Âu, lớp nỉ âm thanh phía sau. Dùng phòng khách, lobby, văn phòng cao cấp.',
 (SELECT id FROM categories WHERE slug='tieu-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 1090000, 1450000, 200, 'in_stock',
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Vật liệu":"Gỗ veneer + lớp nỉ âm thanh","Chiều rộng thanh":"10 / 15 / 20 mm","Độ dày tổng":"12 mm","Kích thước tấm":"600 × 2400 mm","NRC":"0,55 – 0,75","unit":"tấm"}'::jsonb,
 false, true,
 'Gỗ Tiêu Âm Fineline Slats Acoustic | tieuam.com',
 'Gỗ tiêu âm Fineline Slats Acoustic: phong cách Bắc Âu, NRC 0,55–0,75, dùng phòng khách, lobby khách sạn.',
 'go tieu am slats, fineline acoustic, go cach am trang tri'),

-- C7. Tấm Tiêu Âm Remak® Acoustic Sonic
('TA-SONIC-RMK',
 'Tấm Tiêu Âm Remak® Acoustic Sonic — Bền Đẹp Hiệu Quả',
 'tam-tieu-am-remak-acoustic-sonic',
 $$<h2>Tấm Tiêu Âm Remak® Acoustic Sonic</h2>
<p>Tấm tiêu âm dạng module Sonic — kết hợp mút âm thanh cao cấp và khung gỗ bảo vệ. Lắp ráp không cần khoan tường, tháo dỡ dễ dàng. Phù hợp văn phòng hiện đại, phòng thuyết trình, karaoke VIP.</p>$$,
 'Tấm tiêu âm Remak® Acoustic Sonic: module mút + khung gỗ, lắp không khoan tường, dùng văn phòng, phòng thuyết trình.',
 (SELECT id FROM categories WHERE slug='tieu-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 650000, 850000, 300, 'in_stock',
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Cấu trúc":"Mút + khung gỗ (module)","Kích thước":"600 × 600 mm hoặc 600 × 1200 mm","Độ dày":"50 / 70 mm","NRC":"0,85 – 0,95","Lắp đặt":"Treo tường không khoan","unit":"tấm"}'::jsonb,
 false, true,
 'Tấm Tiêu Âm Remak® Acoustic Sonic | tieuam.com',
 'Tấm tiêu âm Remak Acoustic Sonic: module mút+khung gỗ, NRC 0,85–0,95, lắp không khoan tường.',
 'tam tieu am module, acoustic sonic, tieu am van phong'),

-- C8. Bông Tiêu Âm Ecowhite
('TA-ECOWHT',
 'Bông Tiêu Âm Ecowhite — Phòng Sạch Sẽ Thẩm Mỹ',
 'bong-tieu-am-ecowhite',
 $$<h2>Bông Tiêu Âm Ecowhite</h2>
<p>Bông sợi polyester trắng tinh (Ecowhite) — an toàn, không gây ngứa, không sợi khoáng. Hấp thụ âm tốt, thẩm mỹ trắng sạch, dùng cho dự án y tế, trường học, văn phòng sạch.</p>$$,
 'Bông tiêu âm Ecowhite sợi polyester trắng: an toàn, không gây ngứa, NRC 0,75–0,90. Dùng cho y tế, trường học, văn phòng sạch.',
 (SELECT id FROM categories WHERE slug='tieu-am' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 370000, 500000, 500, 'in_stock',
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Vật liệu":"Sợi polyester (PET)","Màu sắc":"Trắng tinh","Tỷ trọng":"40 – 80 kg/m³","Độ dày":"25 / 50 mm","NRC":"0,75 – 0,90","An toàn":"Không gây ngứa, không bụi khoáng","unit":"m²"}'::jsonb,
 false, true,
 'Bông Tiêu Âm Ecowhite Sợi Polyester | tieuam.com',
 'Bông tiêu âm Ecowhite sợi polyester trắng: an toàn NRC 0,75–0,90, dùng y tế, trường học, văn phòng.',
 'bong tieu am trang, ecowhite, soi polyester, tieu am y te')

ON CONFLICT (slug) DO UPDATE SET
  name              = EXCLUDED.name,
  description       = EXCLUDED.description,
  short_description = EXCLUDED.short_description,
  price             = EXCLUDED.price,
  original_price    = EXCLUDED.original_price,
  attributes        = EXCLUDED.attributes,
  meta_title        = EXCLUDED.meta_title,
  meta_description  = EXCLUDED.meta_description,
  meta_keywords     = EXCLUDED.meta_keywords,
  is_featured       = EXCLUDED.is_featured,
  updated_at        = CURRENT_TIMESTAMP;


-- ============================================================
-- D. CHỐNG CHÁY (ceramic fiber)
-- ============================================================

INSERT INTO products (sku,name,slug,description,short_description,
  category_id,brand_id,price,original_price,stock_quantity,stock_status,
  images,attributes,is_featured,is_active,
  meta_title,meta_description,meta_keywords)
VALUES

-- D1. Bông Gốm Ceramic Fiber
('CC-CERAMIC-FIBER',
 'Bông Gốm Ceramic Fiber — Vật Liệu Chống Cháy An Toàn',
 'bong-gom-ceramic-fiber',
 $$<h2>Bông Gốm Ceramic Fiber (Ceramic Fibre Blanket)</h2>
<p>Bông gốm alumino-silicate chịu nhiệt cao — dùng lót lò nung công nghiệp, bảo ôn đường ống hơi nước nhiệt độ cực cao. Chịu nhiệt từ 1000°C đến 1600°C tùy loại.</p>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
<thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead>
<tbody>
<tr><td>Tỷ trọng</td><td>96 / 128 / 160 / 192 kg/m³</td></tr>
<tr><td>Độ dày</td><td>25 / 50 mm</td></tr>
<tr><td>Nhiệt độ tối đa (loại STD)</td><td>1000°C</td></tr>
<tr><td>Nhiệt độ tối đa (loại HP)</td><td>1260°C</td></tr>
<tr><td>Nhiệt độ tối đa (loại HPS)</td><td>1430°C</td></tr>
</tbody>
</table>$$,
 'Bông gốm Ceramic Fiber alumino-silicate: chịu nhiệt 1000–1430°C. Tỷ trọng 96–192 kg/m³. Lót lò nung, bảo ôn đường ống hơi nước.',
 (SELECT id FROM categories WHERE slug='chong-chay' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 350000, 480000, 300, 'in_stock',
 '["https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Vật liệu":"Alumino-silicate (ceramic fibre)","Tỷ trọng":"96 – 192 kg/m³","Độ dày":"25 / 50 mm","Chịu nhiệt (STD)":"1000°C","Chịu nhiệt (HP)":"1260°C","Chịu nhiệt (HPS)":"1430°C","unit":"m²"}'::jsonb,
 false, true,
 'Bông Gốm Ceramic Fiber Chịu Nhiệt | tieuam.com',
 'Bông gốm Ceramic Fiber alumino-silicate: chịu nhiệt 1000–1430°C, tỷ trọng 96–192 kg/m³.',
 'bong gom ceramic, ceramic fiber, chiu nhiet cao, chong chay lo nung'),

-- D2. Tấm Chống Cháy CSB
('CC-CSB-TAM',
 'Tấm Chống Cháy CSB — Hàng Rào Chống Cháy Trong Xây Dựng',
 'tam-chong-chay-csb',
 $$<h2>Tấm Chống Cháy CSB (Calcium Silicate Board)</h2>
<p>Tấm calcium silicate CSB — vật liệu chống cháy không mùi, không độc, không chứa amiăng. Dùng vách ngăn chống cháy, trần chống cháy theo TCVN 2622, cấp chịu lửa REI 60–120 phút.</p>$$,
 'Tấm chống cháy CSB calcium silicate: không amiăng, cấp REI 60–120 phút, không mùi không độc. Dùng vách trần chống cháy TCVN 2622.',
 (SELECT id FROM categories WHERE slug='chong-chay' LIMIT 1),
 (SELECT id FROM brands WHERE slug='remak' LIMIT 1),
 38000, 55000, 1000, 'in_stock',
 '["https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?w=600&auto=format&fit=crop"]'::jsonb,
 '{"Vật liệu":"Calcium Silicate (CSB)","Tỷ trọng":"850 – 1000 kg/m³","Độ dày":"6 / 9 / 12 mm","Kích thước":"600 × 1200 mm","Cấp chịu lửa":"REI 60 – 120 phút","Amiăng":"Không chứa","unit":"tấm"}'::jsonb,
 false, true,
 'Tấm Chống Cháy CSB Calcium Silicate | tieuam.com',
 'Tấm chống cháy CSB calcium silicate: không amiăng, REI 60–120 phút, dùng vách trần chống cháy.',
 'tam chong chay, CSB, calcium silicate, REI 120, chong chay toa nha')

ON CONFLICT (slug) DO UPDATE SET
  name              = EXCLUDED.name,
  description       = EXCLUDED.description,
  short_description = EXCLUDED.short_description,
  price             = EXCLUDED.price,
  original_price    = EXCLUDED.original_price,
  attributes        = EXCLUDED.attributes,
  meta_title        = EXCLUDED.meta_title,
  meta_description  = EXCLUDED.meta_description,
  meta_keywords     = EXCLUDED.meta_keywords,
  is_featured       = EXCLUDED.is_featured,
  updated_at        = CURRENT_TIMESTAMP;


-- ============================================================
-- E. CẬP NHẬT is_active cho toàn bộ sản phẩm cũ bị NULL
-- ============================================================
UPDATE products SET is_active = true WHERE is_active IS NULL;


-- ── VERIFY ────────────────────────────────────────────────────
SELECT c.name AS category, COUNT(p.id) AS so_san_pham
FROM products p
JOIN categories c ON p.category_id = c.id
GROUP BY c.name
ORDER BY so_san_pham DESC;
