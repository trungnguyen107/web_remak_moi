-- ============================================================
-- Remak® Stonewool (Bông Đá Khoáng) — Seed / Upsert
-- Source: https://mutgai.com/bong-da-remak-stonewool-vat-lieu-cach-am-cach-nhiet/
-- Updated: 2026-06-18
-- ============================================================

-- ── 1. UPSERT PRODUCT ────────────────────────────────────────
INSERT INTO products (
  sku, name, slug,
  description, short_description,
  category_id, brand_id,
  price, original_price,
  stock_quantity, stock_status,
  images,
  attributes, specifications,
  meta_title, meta_description, meta_keywords,
  is_featured, is_active
) VALUES (
  'RMKST-MAIN',
  'Bông Đá Remak® Stonewool — Vật Liệu Cách Âm Cách Nhiệt',
  'bong-da-remak-stonewool-vat-lieu-cach-am-cach-nhiet',

  /* ── description (HTML, hiển thị trong tab "Mô tả chi tiết") ── */
  $$<h2>Bông Đá Khoáng Remak® Stonewool là gì?</h2>
<p>Remak® Stonewool (Bông đá khoáng / Bông khoáng / Mineral Wool) là vật liệu cách âm, cách nhiệt cao cấp được sản xuất từ đá khoáng tự nhiên và xỉ lò cao tái chế, nung chảy ở nhiệt độ &gt; 1600°C rồi kéo thành sợi cực mảnh. Cấu trúc sợi đan xen ngẫu nhiên tạo ra vô số khoang khí nhỏ — nền tảng cho hiệu quả cách âm và cách nhiệt vượt trội.</p>

<h2>Thông số kỹ thuật chi tiết</h2>
<div style="overflow-x:auto">
<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:0.9em">
<thead style="background:#f1f5f9">
  <tr><th>Thông số</th><th>Giá trị</th><th>Tiêu chuẩn</th></tr>
</thead>
<tbody>
  <tr><td>Tỷ trọng (Mật độ)</td><td>40 – 100 kg/m³</td><td>ISO 9229</td></tr>
  <tr><td>Độ dày tiêu chuẩn</td><td>50 – 100 mm</td><td>—</td></tr>
  <tr><td>Kích thước tấm</td><td>600 × 1200 mm</td><td>—</td></tr>
  <tr><td>Tiêu chuẩn cháy</td><td>Cấp A1 — không cháy, không sinh khói độc</td><td>ASTM E84, EN 13501-1</td></tr>
  <tr><td>Cường độ nén</td><td>≥ 30 kPa</td><td>ISO 826</td></tr>
  <tr><td>Cường độ kéo</td><td>≥ 7,5 kPa</td><td>EN 13162</td></tr>
  <tr><td>Hệ số hút âm NRC</td><td>0,80</td><td>ASTM C423</td></tr>
  <tr><td>Chỉ số giảm âm Rw</td><td>41 dB</td><td>ISO 717-1</td></tr>
  <tr><td>Hệ số dẫn nhiệt λ</td><td>0,034 – 0,040 W/m·K</td><td>EN 12667</td></tr>
  <tr><td>Chịu nhiệt tối đa</td><td>600 °C</td><td>—</td></tr>
  <tr><td>Độ hút ẩm</td><td>&lt; 1% khối lượng</td><td>EN 1609</td></tr>
  <tr><td>Không chứa amiăng</td><td>Có (Asbestos-free)</td><td>—</td></tr>
</tbody>
</table>
</div>

<h2>Ưu điểm nổi bật</h2>
<ul>
  <li><strong>Cách âm hiệu quả:</strong> Cấu trúc sợi khoáng đan xen và mật độ cao (40–100 kg/m³) hấp thụ sóng âm tần trung và cao. Hệ số NRC đạt 0,80 — giảm âm rõ rệt trong phòng ngủ, phòng họp, phòng thu.</li>
  <li><strong>Cách nhiệt vượt trội:</strong> Hệ số dẫn nhiệt λ = 0,034–0,040 W/m·K; tiết kiệm đến 30% chi phí điện năng điều hoà.</li>
  <li><strong>Chống cháy tuyệt đối:</strong> Đạt cấp A1 (ASTM E84, EN 13501-1) — không cháy, không nhỏ giọt, không sinh khói độc; an toàn cho công trình dân dụng lẫn công nghiệp.</li>
  <li><strong>Bền theo thời gian:</strong> Kháng ẩm, kháng côn trùng, không biến dạng. Tuổi thọ 30–50 năm.</li>
  <li><strong>Thân thiện môi trường:</strong> Không amiăng; sản xuất từ nguyên liệu tái chế; đạt chứng nhận xanh.</li>
</ul>

<h2>Mật độ và ứng dụng phù hợp</h2>
<div style="overflow-x:auto">
<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:0.9em">
<thead style="background:#f1f5f9">
  <tr><th>Tỷ trọng</th><th>Ứng dụng chính</th><th>Giá tham khảo</th></tr>
</thead>
<tbody>
  <tr><td>40 kg/m³</td><td>Vách ngăn nhẹ, trần thạch cao văn phòng</td><td>120.000 ₫/m²</td></tr>
  <tr><td>50 kg/m³</td><td>Cách âm tường phòng ngủ, nhà ở</td><td>155.000 ₫/m²</td></tr>
  <tr><td>60 kg/m³</td><td>Phòng thu, studio, ống gió HVAC</td><td>185.000 ₫/m²</td></tr>
  <tr><td>80 kg/m³</td><td>Cách nhiệt công nghiệp, mái tôn nhà xưởng</td><td>235.000 ₫/m²</td></tr>
  <tr><td>100 kg/m³</td><td>Sàn kỹ thuật, chịu tải cao, cách nhiệt đường ống</td><td>290.000 ₫/m²</td></tr>
</tbody>
</table>
</div>

<h2>Ứng dụng tiêu biểu</h2>
<ul>
  <li>Cách âm tường, vách ngăn văn phòng, khách sạn, chung cư</li>
  <li>Cách nhiệt mái tôn, tường ngoài, sàn bê tông</li>
  <li>Hệ thống điều không khí HVAC (ống gió, phòng AHU, phòng máy)</li>
  <li>Bảo ôn đường ống nước nóng / lạnh công nghiệp</li>
  <li>Phòng thu âm, studio, rạp chiếu phim gia đình</li>
  <li>Chống cháy cho kết cấu thép tại các dự án công nghiệp</li>
</ul>

<h2>Hướng dẫn thi công cơ bản</h2>
<ol>
  <li>Đo và cắt tấm Stonewool theo kích thước cần thiết bằng dao rọc hoặc cưa tay.</li>
  <li>Đặt tấm chèn vào khoang vách khung thép hoặc khung gỗ, đảm bảo khít khít bốn cạnh.</li>
  <li>Với vách hai lớp: bố trí lớp thứ hai so le mạch để triệt tiêu đường truyền âm thanh.</li>
  <li>Dùng dây thép hoặc kẹp inox cố định khi lắp tại vách đứng/mái.</li>
  <li>Hoàn thiện bề mặt bằng tấm thạch cao, tole hoặc lớp phủ chống thấm tuỳ ứng dụng.</li>
</ol>$$,

  /* ── short_description ── */
  'Bông đá khoáng Remak® Stonewool: NRC 0,80 · Rw 41 dB · λ = 0,034 W/m·K · Chống cháy cấp A1 · Chịu nhiệt 600°C · Tỷ trọng 40–100 kg/m³. Dùng cho cách âm, cách nhiệt, HVAC và phòng thu.',

  /* ── category & brand (Remak brand = id 1) ── */
  (SELECT id FROM categories WHERE slug IN ('cach-am','vat-lieu-cach-am') ORDER BY id LIMIT 1),
  (SELECT id FROM brands WHERE slug = 'remak' LIMIT 1),

  /* ── pricing ── */
  155000, 195000,
  1000, 'in_stock',

  /* ── images ── */
  '["https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg","https://www.tieuam.com/images/products/2021/03/26/slideshow_large/giai_phap_cach_am_banner_1616745454.jpg"]'::jsonb,

  /* ── attributes (hiển thị trong bảng "Thông số sản phẩm") ── */
  '{
    "Tỷ trọng": "40 – 100 kg/m³",
    "Độ dày": "50 – 100 mm",
    "Kích thước tấm": "600 × 1200 mm",
    "Hệ số hút âm NRC": "0,80",
    "Chỉ số giảm âm Rw": "41 dB",
    "Hệ số dẫn nhiệt λ": "0,034 – 0,040 W/m·K",
    "Chịu nhiệt tối đa": "600 °C",
    "Tiêu chuẩn cháy": "Cấp A1 — ASTM E84, EN 13501-1",
    "Cường độ nén": "≥ 30 kPa (ISO 826)",
    "Cường độ kéo": "≥ 7,5 kPa (EN 13162)",
    "Độ hút ẩm": "< 1% khối lượng (EN 1609)",
    "Amiăng": "Không chứa (Asbestos-free)",
    "unit": "m²"
  }'::jsonb,

  /* ── specifications (cấu trúc chuẩn cho API/export sau này) ── */
  '{
    "rows": [
      { "param": "Tỷ trọng",               "value": "40 – 100 kg/m³",            "standard": "ISO 9229"          },
      { "param": "Độ dày tiêu chuẩn",      "value": "50 – 100 mm",               "standard": "—"                 },
      { "param": "Kích thước tấm",          "value": "600 × 1200 mm",             "standard": "—"                 },
      { "param": "Tiêu chuẩn cháy",        "value": "Cấp A1 (không cháy)",       "standard": "ASTM E84, EN 13501-1" },
      { "param": "Cường độ nén",            "value": "≥ 30 kPa",                  "standard": "ISO 826"           },
      { "param": "Cường độ kéo",            "value": "≥ 7,5 kPa",                 "standard": "EN 13162"          },
      { "param": "Hệ số hút âm NRC",       "value": "0,80",                       "standard": "ASTM C423"         },
      { "param": "Chỉ số giảm âm Rw",      "value": "41 dB",                      "standard": "ISO 717-1"         },
      { "param": "Hệ số dẫn nhiệt λ",      "value": "0,034 – 0,040 W/m·K",       "standard": "EN 12667"          },
      { "param": "Chịu nhiệt tối đa",      "value": "600 °C",                     "standard": "—"                 },
      { "param": "Độ hút ẩm",              "value": "< 1% khối lượng",            "standard": "EN 1609"           },
      { "param": "Amiăng",                 "value": "Không chứa",                 "standard": "—"                 }
    ]
  }'::jsonb,

  /* ── SEO ── */
  'Bông Đá Remak® Stonewool — Cách Âm NRC 0,80 · Cách Nhiệt λ=0,034 W/m·K | tieuam.com',
  'Bông đá khoáng Remak® Stonewool: NRC 0,80 · Rw 41 dB · chống cháy A1 · chịu nhiệt 600°C. Tỷ trọng 40–100 kg/m³. Giao hàng toàn quốc, tư vấn miễn phí 0936.106.338.',
  'bong da remak, stonewool, bong khoang cach am, bong da khoang, mineral wool, vat lieu cach am cach nhiet, NRC 0.80, chong chay A1, chiu nhiet 600 do',

  true, true

) ON CONFLICT (slug) DO UPDATE SET
  name              = EXCLUDED.name,
  description       = EXCLUDED.description,
  short_description = EXCLUDED.short_description,
  price             = EXCLUDED.price,
  original_price    = EXCLUDED.original_price,
  images            = EXCLUDED.images,
  attributes        = EXCLUDED.attributes,
  specifications    = EXCLUDED.specifications,
  meta_title        = EXCLUDED.meta_title,
  meta_description  = EXCLUDED.meta_description,
  meta_keywords     = EXCLUDED.meta_keywords,
  is_featured       = EXCLUDED.is_featured,
  updated_at        = CURRENT_TIMESTAMP;


-- ── 2. VARIANTS (5 mật độ) ───────────────────────────────────
-- Chạy sau khi sản phẩm đã tồn tại trong bảng products
DO $$
DECLARE
  _pid INTEGER;
BEGIN
  SELECT id INTO _pid FROM products WHERE slug = 'bong-da-remak-stonewool-vat-lieu-cach-am-cach-nhiet';
  IF _pid IS NULL THEN RETURN; END IF;

  INSERT INTO product_variants (product_id, sku, name, price, stock_quantity, is_active, variant_attributes)
  VALUES
    (_pid, 'RMKST-V40',  'Tỷ trọng 40 kg/m³ — Dày 50mm', 120000, 500, true,
     '{"ty_trong":"40 kg/m³","do_day":"50mm","ung_dung":"Vách nhẹ, trần thạch cao"}'::jsonb),
    (_pid, 'RMKST-V50',  'Tỷ trọng 50 kg/m³ — Dày 50mm', 155000, 500, true,
     '{"ty_trong":"50 kg/m³","do_day":"50mm","ung_dung":"Tường phòng ngủ, nhà ở"}'::jsonb),
    (_pid, 'RMKST-V60',  'Tỷ trọng 60 kg/m³ — Dày 50mm', 185000, 300, true,
     '{"ty_trong":"60 kg/m³","do_day":"50mm","ung_dung":"Phòng thu, ống gió HVAC"}'::jsonb),
    (_pid, 'RMKST-V80',  'Tỷ trọng 80 kg/m³ — Dày 50mm', 235000, 200, true,
     '{"ty_trong":"80 kg/m³","do_day":"50mm","ung_dung":"Cách nhiệt công nghiệp, mái tôn"}'::jsonb),
    (_pid, 'RMKST-V100', 'Tỷ trọng 100 kg/m³ — Dày 50mm', 290000, 150, true,
     '{"ty_trong":"100 kg/m³","do_day":"50mm","ung_dung":"Sàn kỹ thuật, chịu tải cao"}'::jsonb)
  ON CONFLICT (sku) DO UPDATE SET
    name               = EXCLUDED.name,
    price              = EXCLUDED.price,
    variant_attributes = EXCLUDED.variant_attributes,
    stock_quantity     = EXCLUDED.stock_quantity;
END;
$$;


-- ── 3. PRODUCT IMAGES (bổ sung ảnh vào bảng product_images) ──
DO $$
DECLARE
  _pid INTEGER;
BEGIN
  SELECT id INTO _pid FROM products WHERE slug = 'bong-da-remak-stonewool-vat-lieu-cach-am-cach-nhiet';
  IF _pid IS NULL THEN RETURN; END IF;

  -- Xóa ảnh cũ để tránh trùng
  DELETE FROM product_images WHERE product_id = _pid;

  INSERT INTO product_images (product_id, image_url, alt_text, display_order, is_featured) VALUES
    (_pid, 'https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg',
     'Bông đá khoáng Remak® Stonewool — tấm cách âm cách nhiệt', 0, true),
    (_pid, 'https://www.tieuam.com/images/products/2021/03/26/slideshow_large/giai_phap_cach_am_banner_1616745454.jpg',
     'Giải pháp cách âm Remak® Stonewool ứng dụng thực tế', 1, false);
END;
$$;


-- ── 4. VERIFY ────────────────────────────────────────────────
SELECT
  p.id,
  p.sku,
  p.name,
  p.price,
  p.is_active,
  (SELECT COUNT(*) FROM product_variants WHERE product_id = p.id) AS variant_count,
  (SELECT COUNT(*) FROM product_images  WHERE product_id = p.id) AS image_count
FROM products p
WHERE p.slug = 'bong-da-remak-stonewool-vat-lieu-cach-am-cach-nhiet';
