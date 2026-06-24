-- =============================================
-- REMAK.VN - SEED DATA
-- =============================================

-- 1. UPDATE CATEGORIES & BRANDS
UPDATE categories SET name='Vat lieu Cach Am', slug='vat-lieu-cach-am' WHERE id=1;
UPDATE categories SET name='Vat lieu Cach Nhiet', slug='vat-lieu-cach-nhiet' WHERE id=2;
UPDATE categories SET name='Tam Tieu Am', slug='tam-tieu-am' WHERE id=3;

UPDATE brands SET name='Remak', slug='remak' WHERE id=1;
UPDATE brands SET name='Acoustiblok', slug='acoustiblok' WHERE id=2;
UPDATE brands SET name='Rockwool', slug='rockwool' WHERE id=3;

-- 2. PRODUCTS
INSERT INTO products (sku, name, slug, description, short_description, category_id, brand_id, price, original_price, stock_quantity, stock_status, images, is_featured, is_active) VALUES
('CA-ROOL-50','Bong Khoang Cach Am Rockwool 50mm','bong-khoang-cach-am-rockwool-50mm','Bong khoang Rockwool day 50mm, chi so hap thu am NRC 0.95. Ung dung lam tuong, tran cach am phong thu, van phong, nha o. Chong chay cap A1, chiu nhiet den 700°C.','Bong khoang cach am & cach nhiet cao cap, NRC 0.95',1,3,85000,110000,500,'in_stock','["https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop"]',true,true),
('CA-FOAM-40','Tam Mut Xop Tieu Am Melamine 40mm','tam-mut-xop-tieu-am-melamine-40mm','Tam foam tieu am Melamine cao cap day 40mm, trong luong nhe, he so hap thu am cao. Phu hop phong thu, studio, phong hop, rap chieu phim gia dinh.','Foam tieu am melamine chuyen dung cho studio & phong hop',3,1,120000,150000,300,'in_stock','["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]',true,true),
('CN-XPS-50','Tam XPS Cach Nhiet Chong Tham 50mm','tam-xps-cach-nhiet-chong-tham-50mm','Tam cach nhiet XPS day 50mm, he so dan nhiet lambda=0.030 W/m.K. Chong tham nuoc tuyet doi, dung cho mai, san, tuong ngoai.','Tam cach nhiet XPS chong tham, dung cho mai & san',2,1,95000,120000,400,'in_stock','["https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=600&auto=format&fit=crop"]',true,true),
('CA-PANEL-60','Panel Cach Am EPS Sandwich 60mm','panel-cach-am-eps-sandwich-60mm','Panel sandwich EPS loi xop day 60mm, 2 mat ton ma kem day 0.47mm. Cach am, cach nhiet, chong chay. Lap dung nhanh cho kho xuong, nha tien che.','Panel sandwich EPS lap dung nhanh, cach am & cach nhiet',1,1,250000,320000,200,'in_stock','["https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&auto=format&fit=crop"]',true,true),
('CA-WOOL-30','Bong Thuy Tinh Cach Am Glasswool 30mm','bong-thuy-tinh-cach-am-glasswool-30mm','Bong thuy tinh Glasswool day 30mm, ty trong 32 kg/m3. Hap thu am thanh hieu qua o dai tan trung & cao. Phu hop tran thach cao, vach ngan van phong.','Glasswool cach am mong nhe cho vach tran thach cao',1,2,45000,60000,800,'in_stock','["https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=600&auto=format&fit=crop"]',true,true),
('CN-PU-SPRAY','Foam PU Phun Cach Nhiet Mai Ton','foam-pu-phun-cach-nhiet-mai-ton','Foam polyurethane phun tai cho, tao lop cach nhiet lien mach tren mai ton. Do dan nhiet cuc thap lambda=0.022 W/m.K, tuoi tho 20+ nam. Giam nhiet do trong nha 8-12°C.','Foam PU phun mai ton, giam nhiet 8-12°C, ben 20 nam',2,1,180000,220000,150,'in_stock','["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop"]',true,true),
('CA-RUBBER-5','Tham Cao Su Non Cach Rung 5mm','tham-cao-su-non-cach-rung-5mm','Tam cao su non chuyen dung cach rung, day 5mm. Dat duoi thiet bi may moc, san phong tap gym, san nhac cu de hap thu rung dong va giam tieng on lan truyen qua ket cau.','Tham cao su cach rung cho gym, studio, thiet bi cong nghiep',1,1,65000,80000,600,'in_stock','["https://images.unsplash.com/photo-1571019613576-2b22c76fd955?w=600&auto=format&fit=crop"]',true,true),
('CN-ALU-FOIL','Tam Nhom Phan Xa Nhiet Radiant Barrier','tam-nhom-phan-xa-nhiet-radiant-barrier','Tam nhom phan xa nhiet 2 mat, do phan xa nhiet buc xa 97%. Lap duoi mai ton hoac mai ngoi de phan xa nhiet mat troi, giam tai dieu hoa 20-30%.','Tam nhom phan xa nhiet 97%, tiet kiem dien dieu hoa 20-30%',2,1,35000,45000,1000,'in_stock','["https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?w=600&auto=format&fit=crop"]',true,true);

-- 3. BLOG CATEGORIES update
UPDATE blog_categories SET name='Kien thuc', slug='kien-thuc' WHERE id=1;
UPDATE blog_categories SET name='Huong dan', slug='huong-dan' WHERE id=2;
UPDATE blog_categories SET name='Bao tri', slug='bao-tri' WHERE id=3;

-- 4. BLOG POSTS
INSERT INTO blog_posts (title, slug, excerpt, content, featured_image_url, category_id, author_id, status, published_at) VALUES
(
  'Huong dan chon vat lieu cach am cho phong ngu',
  'huong-dan-chon-vat-lieu-cach-am-phong-ngu',
  'Bi quyet lua chon dung loai vat lieu cach am phu hop voi ngan sach va yeu cau ky thuat cho phong ngu gia dinh.',
  '<p>Cach am phong ngu la nhu cau ngay cang pho bien trong cac do thi on ao. Bai viet nay huong dan ban cach chon dung vat lieu.</p><h3>1. Xac dinh nguon tieng on</h3><p>Truoc tien can xac dinh tieng on den tu dau: ben ngoai (duong pho, hang xom) hay ben trong (phong khac, may lanh). Moi nguon can giai phap khac nhau.</p><h3>2. Chon vat lieu phu hop</h3><p>Voi tuong: bong khoang Rockwool 50mm + vach thach cao 2 lop cho hieu qua tot nhat. Voi san: tham cao su non 5mm hoac underlayment EVA chong rung. Voi cua: cua cach am chuyen dung hoac seal acoustic.</p>',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop',
  1, 1, 'published', NOW() - INTERVAL '3 days'
),
(
  'So sanh Rockwool va Glasswool loai nao tot hon',
  'so-sanh-rockwool-va-glasswool',
  'Phan tich chi tiet uu nhuoc diem cua hai loai bong khoang pho bien nhat thi truong de giup ban dua ra lua chon dung dan.',
  '<p>Rockwool (bong da) va Glasswool (bong thuy tinh) la hai vat lieu cach am-cach nhiet pho bien nhat. Cung tim hieu su khac biet.</p><h3>Rockwool</h3><p>Uu diem: Chiu nhiet cao (700°C+), chong chay cap A1, he so hap thu am NRC 0.90-0.95, ben voi do am.</p><h3>Glasswool</h3><p>Uu diem: Gia re hon, trong luong nhe, de thi cong. Nhuoc diem: Chiu nhiet thap hon (400°C), de hut am neu khong boc ky.</p><h3>Ket luan</h3><p>Cong trinh dan dung thong thuong: Glasswool la du. Khu cong nghiep, khu ky thuat: chon Rockwool.</p>',
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop',
  1, 1, 'published', NOW() - INTERVAL '7 days'
),
(
  'Chi phi cach nhiet mai ton bao gia 2026',
  'chi-phi-cach-nhiet-mai-ton-bao-gia-2026',
  'Tong hop bao gia moi nhat cac giai phap cach nhiet mai ton pho bien tai Viet Nam, kem huong dan tinh khoi luong.',
  '<p>Mai ton hap thu nhiet mat troi rat manh, khien nhiet do trong nha tang cao vao mua he. Duoi day la bang gia cac giai phap hieu qua nhat.</p><h3>Bang gia tham khao 2026</h3><ul><li>Foam PU phun: 150,000 - 200,000 d/m2</li><li>Tam nhom phan xa nhiet: 30,000 - 50,000 d/m2</li><li>Tam XPS 30mm: 60,000 - 80,000 d/m2</li><li>Bong khoang + ton: 120,000 - 180,000 d/m2</li></ul><h3>Cach tinh khoi luong</h3><p>Do dien tich mai (dai x rong), cong them 10% hao hut. Lien he Remak de duoc khao sat va bao gia mien phi tai cong trinh.</p>',
  'https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?w=800&auto=format&fit=crop',
  2, 1, 'published', NOW() - INTERVAL '1 days'
);

SELECT 'Products: ' || COUNT(*) as result FROM products
UNION ALL
SELECT 'Blog posts: ' || COUNT(*) FROM blog_posts;
