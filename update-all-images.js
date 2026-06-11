/**
 * update-all-images.js — Cập nhật toàn bộ hình ảnh sản phẩm
 * Dùng photo ID Unsplash đã được xác nhận hoạt động
 * Chạy: node update-all-images.js
 */
const { PrismaClient } = require('./packages/database/generated-client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

const BASE = 'https://images.unsplash.com/photo-';
const Q = '?q=80&w=800&auto=format&fit=crop';

// Photo IDs đã xác nhận hoạt động ổn định
const INSULATION_A  = `${BASE}1504307651254-35680f356dfd${Q}`; // Lắp bông cách nhiệt trần
const INSULATION_B  = `${BASE}1598928636135-d146006ff4be${Q}`; // Công trình xây dựng
const INSULATION_C  = `${BASE}1600585168527-d45eac4d7e71${Q}`; // Bông sợi trắng
const FOAM_BOARD_A  = `${BASE}1503708928676-1cb796a0891e${Q}`; // Tấm foam cứng
const FOAM_BOARD_B  = `${BASE}1503387762-592deb58ef4e${Q}`; // Tấm board
const METAL_PANEL_A = `${BASE}1558618666-fcd25c85cd64${Q}`; // Tấm kim loại / panel
const METAL_PANEL_B = `${BASE}1565785955048-1dcc49d68e4f${Q}`; // Tấm thép công nghiệp
const FOIL_A        = `${BASE}1513467535987-fd81bc7d62f8${Q}`; // Bạc phản nhiệt
const PIPE_A        = `${BASE}1581092160562-40aa08e78837${Q}`; // Ống kỹ thuật / HVAC
const DUCT_A        = `${BASE}1621905252507-b35492cc74b4${Q}`; // Ống gió mềm nhôm
const WOOD_PANEL_A  = `${BASE}1516455590571-18256e5bb9ff${Q}`; // Tấm gỗ/vách ốp
const WOOD_PANEL_B  = `${BASE}1558618666-fcd25c85cd64${Q}`; // Panel bề mặt
const ACOUSTIC_A    = `${BASE}1598488035139-bdbb2231ce04${Q}`; // Mút tiêu âm phòng thu
const RUBBER_A      = `${BASE}1581092160562-40aa08e78837${Q}`; // Ống/gioăng công nghiệp
const CERAMIC_A     = `${BASE}1567538096630-e0c55bd6374c${Q}`; // Vật liệu chịu nhiệt
const TAPE_A        = `${BASE}1513467535987-fd81bc7d62f8${Q}`; // Băng bạc nhôm
const FIRE_A        = `${BASE}1504307651254-35680f356dfd${Q}`; // Chống cháy / insulation

const IMAGES = {
  // ── Bông khoáng Rockwool ────────────────────────────────────────────────
  'bong-khoang-rockwool':              [INSULATION_A, INSULATION_B],
  'bong-khoang-dang-tam-rockwool-80kg':[INSULATION_B, INSULATION_A],
  'bong-khoang-rockwool-cuon-40kg':    [INSULATION_A, INSULATION_B],

  // ── Bông thủy tinh Glasswool ─────────────────────────────────────────────
  'bong-thuy-tinh-glasswool-khong-bac':[INSULATION_A, INSULATION_B],
  'bong-thuy-tinh-glasswool-co-bac':   [FOIL_A, INSULATION_A],

  // ── Bông gốm Ceramic ────────────────────────────────────────────────────
  'bong-gom-ceramic-chiu-nhiet':       [CERAMIC_A, INSULATION_B],

  // ── Xốp XPS ─────────────────────────────────────────────────────────────
  'tam-xop-cach-nhiet-xps-foam':       [FOAM_BOARD_A, FOAM_BOARD_B],

  // ── Túi khí nhôm ────────────────────────────────────────────────────────
  'tui-khi-nhom-cach-nhiet-mai-ton':   [FOIL_A, METAL_PANEL_A],

  // ── Tấm Panel EPS ────────────────────────────────────────────────────────
  'tam-panel-eps-cach-nhiet-50mm':     [METAL_PANEL_A, FOAM_BOARD_A],

  // ── Gỗ tiêu âm ──────────────────────────────────────────────────────────
  'go-tieu-am-duc-lo':                 [WOOD_PANEL_A, METAL_PANEL_A],
  'go-tieu-am-xe-ranh-remak':          [WOOD_PANEL_A, WOOD_PANEL_B],
  'go-tieu-am-duc-lo-kho-lon':         [WOOD_PANEL_A, METAL_PANEL_A],

  // ── Mút tiêu âm ─────────────────────────────────────────────────────────
  'mut-xop-tieu-am-cao-cap':           [ACOUSTIC_A, WOOD_PANEL_A],
  'mut-trung-tieu-am-gai':             [ACOUSTIC_A, INSULATION_B],

  // ── Gioăng cao su ───────────────────────────────────────────────────────
  'gioang-cao-su-chu-v-cach-am-cua':   [RUBBER_A, PIPE_A],
  'gioang-cao-su-epdm-chiu-nhiet':     [PIPE_A, RUBBER_A],

  // ── Ống bảo ôn ──────────────────────────────────────────────────────────
  'ong-bao-on-cao-su-luu-hoa':         [PIPE_A, DUCT_A],
  'ong-bong-khoang-rockwool-co-bac':   [PIPE_A, INSULATION_A],

  // ── Ống gió mềm ─────────────────────────────────────────────────────────
  'ong-gio-mem-nhom-co-bao-on':        [DUCT_A, PIPE_A],

  // ── Chống cháy ──────────────────────────────────────────────────────────
  'tam-panel-rockwool-chong-chay-ei60':[FIRE_A, METAL_PANEL_A],

  // ── Băng keo nhôm ───────────────────────────────────────────────────────
  'bang-keo-nhom-soi-thuy-tinh':       [TAPE_A, METAL_PANEL_A],
};

async function main() {
  console.log('🖼  Cập nhật toàn bộ hình ảnh sản phẩm...\n');

  const products = await prisma.products.findMany({
    select: { id: true, slug: true, name: true },
    orderBy: { id: 'asc' },
  });

  let updated = 0, notFound = 0;

  for (const p of products) {
    const imgs = IMAGES[p.slug];
    if (!imgs) {
      console.log(`  SKIP  [${p.id}] ${p.slug} — không có trong map`);
      notFound++;
      continue;
    }

    // Cập nhật JSON field
    await prisma.products.update({
      where: { id: p.id },
      data: { images: imgs },
    });

    // Đồng bộ bảng product_images
    await prisma.product_images.deleteMany({ where: { product_id: p.id } });
    await prisma.product_images.createMany({
      data: imgs.map((url, idx) => ({
        product_id: p.id,
        image_url: url,
        alt_text: p.name,
        display_order: idx,
        is_featured: idx === 0,
      })),
    });

    console.log(`  ✓  [${p.id}] ${p.name}`);
    updated++;
  }

  console.log(`\n✅ Hoàn tất: ${updated} cập nhật, ${notFound} bỏ qua.`);
}

main()
  .catch(e => { console.error('❌ Lỗi:', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
