/**
 * fix-images.js — Cập nhật ảnh sản phẩm với Unsplash photos phù hợp hơn
 * Chạy: node fix-images.js (từ thư mục /c/erpweb)
 */
const { PrismaClient } = require('./packages/database/generated-client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

// Map slug → ảnh Unsplash phù hợp với từng loại sản phẩm
const IMAGES = {
  // ── Bông khoáng Rockwool ─────────────────────────────────────────────────
  // Insulation install on ceiling/wall
  'bong-khoang-rockwool': [
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?q=80&w=800&auto=format&fit=crop',
  ],
  'bong-khoang-dang-tam-rockwool-80kg': [
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop',
  ],
  'bong-khoang-rockwool-cuon-40kg': [
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Bông thủy tinh Glasswool ─────────────────────────────────────────────
  // Fiberglass insulation rolls (yellow/golden)
  'bong-thuy-tinh-glasswool-khong-bac': [
    'https://images.unsplash.com/photo-1590483838237-774f8ff4cc2b?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?q=80&w=800&auto=format&fit=crop',
  ],
  'bong-thuy-tinh-glasswool-co-bac': [
    'https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1590483838237-774f8ff4cc2b?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Bông gốm Ceramic ────────────────────────────────────────────────────
  // High-temp ceramic fiber blanket
  'bong-gom-ceramic-chiu-nhiet': [
    'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Xốp XPS / EPS ──────────────────────────────────────────────────────
  // Rigid foam insulation boards
  'tam-xop-cach-nhiet-xps-foam': [
    'https://images.unsplash.com/photo-1503708928676-1cb796a0891e?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Túi khí nhôm ────────────────────────────────────────────────────────
  // Reflective aluminum foil bubble insulation
  'tui-khi-nhom-cach-nhiet-mai-ton': [
    'https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Tấm Panel EPS ──────────────────────────────────────────────────────
  // Metal-faced sandwich panels / construction panels
  'tam-panel-eps-cach-nhiet-50mm': [
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503708928676-1cb796a0891e?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Gỗ tiêu âm ─────────────────────────────────────────────────────────
  // Perforated / slotted acoustic wood panels
  'go-tieu-am-duc-lo': [
    'https://images.unsplash.com/photo-1516455590571-18256e5bb9ff?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?q=80&w=800&auto=format&fit=crop',
  ],
  'go-tieu-am-xe-ranh-remak': [
    'https://images.unsplash.com/photo-1516455590571-18256e5bb9ff?q=80&w=800&auto=format&fit=crop',
  ],
  'go-tieu-am-duc-lo-kho-lon': [
    'https://images.unsplash.com/photo-1516455590571-18256e5bb9ff?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Mút tiêu âm ─────────────────────────────────────────────────────────
  // Acoustic foam panels / egg crate foam
  'mut-xop-tieu-am-cao-cap': [
    'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop',
  ],
  'mut-trung-tieu-am-gai': [
    'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Gioăng cao su ──────────────────────────────────────────────────────
  // Rubber door seals / EPDM gaskets
  'gioang-cao-su-chu-v-cach-am-cua': [
    'https://images.unsplash.com/photo-1617791160588-241658ad943d?q=80&w=800&auto=format&fit=crop',
  ],
  'gioang-cao-su-epdm-chiu-nhiet': [
    'https://images.unsplash.com/photo-1617791160588-241658ad943d?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Ống bảo ôn ─────────────────────────────────────────────────────────
  // Pipe insulation / foam tube for HVAC
  'ong-bao-on-cao-su-luu-hoa': [
    'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?q=80&w=800&auto=format&fit=crop',
  ],
  'ong-bong-khoang-rockwool-co-bac': [
    'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Ống gió mềm ─────────────────────────────────────────────────────────
  // Flexible aluminum HVAC duct
  'ong-gio-mem-nhom-co-bao-on': [
    'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Chống cháy ─────────────────────────────────────────────────────────
  // Fire-rated construction panels / fire protection
  'tam-panel-rockwool-chong-chay-ei60': [
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800&auto=format&fit=crop',
  ],

  // ── Băng keo nhôm ──────────────────────────────────────────────────────
  // Aluminum fiber-reinforced tape
  'bang-keo-nhom-soi-thuy-tinh': [
    'https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?q=80&w=800&auto=format&fit=crop',
  ],
};

async function main() {
  console.log('🖼  Bắt đầu cập nhật hình ảnh sản phẩm...\n');

  const products = await prisma.products.findMany({
    select: { id: true, slug: true, name: true },
    orderBy: { id: 'asc' },
  });

  console.log(`Tìm thấy ${products.length} sản phẩm:\n`);

  let updated = 0;
  let skipped = 0;

  for (const p of products) {
    const imgs = IMAGES[p.slug];
    if (!imgs) {
      console.log(`  SKIP  [${p.id}] ${p.slug}`);
      skipped++;
      continue;
    }
    await prisma.products.update({
      where: { id: p.id },
      data: { images: JSON.stringify(imgs) },
    });
    console.log(`  ✓ OK  [${p.id}] ${p.name}`);
    updated++;
  }

  console.log(`\n✅ Hoàn tất: ${updated} sản phẩm đã cập nhật, ${skipped} bỏ qua.`);
}

main()
  .catch(e => { console.error('❌ Lỗi:', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
