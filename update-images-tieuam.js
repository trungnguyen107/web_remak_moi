/**
 * Cập nhật ảnh sản phẩm từ nguồn tieuam.com (Remak Vietnam chính thức)
 */
const { PrismaClient } = require('./packages/database/generated-client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

const T = 'https://www.tieuam.com/images/products';

const IMAGES = {
  // ── Bông khoáng Rockwool ────────────────────────────────────────────────
  'bong-khoang-rockwool': [
    `${T}/webp/rockwool-slab-thumb_1509763245.jpg`,
    `${T}/2017/11/01/resized/rockwool_roll_thumb_1509511678.jpg`,
  ],
  'bong-khoang-dang-tam-rockwool-80kg': [
    `${T}/webp/rockwool-slab-thumb_1509763245.jpg`,
    `${T}/2017/03/25/resized/rowckwool_roll_thumb_1490412926.jpg`,
  ],
  'bong-khoang-rockwool-cuon-40kg': [
    `${T}/2017/11/01/resized/rockwool_roll_thumb_1509511678.jpg`,
    `${T}/2017/03/25/resized/rowckwool_roll_thumb_1490412926.jpg`,
  ],

  // ── Bông thủy tinh Glasswool ─────────────────────────────────────────────
  'bong-thuy-tinh-glasswool-khong-bac': [
    `${T}/2021/10/15/resized/remak02_1634270518.jpg`,
  ],
  'bong-thuy-tinh-glasswool-co-bac': [
    `${T}/2021/10/15/resized/remak02_1634270518.jpg`,
  ],

  // ── Bông gốm Ceramic ────────────────────────────────────────────────────
  'bong-gom-ceramic-chiu-nhiet': [
    `${T}/2018/04/28/resized/ceramic-fibre-modules-thumb_1524907616.jpg`,
  ],

  // ── Xốp XPS ─────────────────────────────────────────────────────────────
  'tam-xop-cach-nhiet-xps-foam': [
    `${T}/2021/04/18/resized/cement-xps-thumb_1618748259.jpg`,
  ],

  // ── Túi khí nhôm ────────────────────────────────────────────────────────
  'tui-khi-nhom-cach-nhiet-mai-ton': [
    `${T}/2020/07/24/resized/thumb_1595581078.jpg`,
    `${T}/2021/04/18/resized/cement-xps-thumb_1618748259.jpg`,
  ],

  // ── Tấm Panel EPS ────────────────────────────────────────────────────────
  'tam-panel-eps-cach-nhiet-50mm': [
    `${T}/2021/04/18/resized/cement-xps-thumb_1618748259.jpg`,
    `${T}/2021/04/25/resized/sop_thumb_1619347474.jpg`,
  ],

  // ── Gỗ tiêu âm ──────────────────────────────────────────────────────────
  'go-tieu-am-duc-lo': [
    `${T}/2021/05/01/resized/pop_thumb_1619883493.jpg`,
    `${T}/2021/04/25/resized/sop_thumb_1619347474.jpg`,
  ],
  'go-tieu-am-xe-ranh-remak': [
    `${T}/2021/05/01/resized/pop_thumb_1619883493.jpg`,
  ],
  'go-tieu-am-duc-lo-kho-lon': [
    `${T}/2021/05/01/resized/pop_thumb_1619883493.jpg`,
    `${T}/2021/04/25/resized/sop_thumb_1619347474.jpg`,
  ],

  // ── Mút tiêu âm ─────────────────────────────────────────────────────────
  'mut-xop-tieu-am-cao-cap': [
    `${T}/2016/06/24/resized/mut-phang_thumb_1466732490.jpg`,
    `${T}/2016/09/14/resized/mutdo3_1473818402.jpg`,
  ],
  'mut-trung-tieu-am-gai': [
    `${T}/2016/06/23/resized/thumb_mut_trung_tieu_am_1466664337.jpg`,
    `${T}/2016/06/23/resized/thumb_mut_gai_tieu_am_1466664182.jpg`,
  ],

  // ── Gioăng cao su ───────────────────────────────────────────────────────
  'gioang-cao-su-chu-v-cach-am-cua': [
    `${T}/2022/07/26/resized/gioang-cao-su-non_7_1658826928.jpg`,
    `${T}/2023/05/26/resized/gioang-phot-ni-cach-am-tieu-am_3_1685072699.jpg`,
  ],
  'gioang-cao-su-epdm-chiu-nhiet': [
    `${T}/2022/07/26/resized/gioang-cao-su-non_7_1658826928.jpg`,
  ],

  // ── Ống bảo ôn ──────────────────────────────────────────────────────────
  'ong-bao-on-cao-su-luu-hoa': [
    `${T}/webp/ong-cao-su-luu-hoa-thumb_1541233031.jpg`,
    `${T}/2018/09/13/resized/ong_xop_bao_on_kep_thumb_1536804023.jpg`,
  ],
  'ong-bong-khoang-rockwool-co-bac': [
    `${T}/2019/09/25/resized/ong-gio-mem-co-bao-on-bong-thuy-tinh-remak_1569405189.jpg`,
    `${T}/webp/ong-cao-su-luu-hoa-thumb_1541233031.jpg`,
  ],

  // ── Ống gió mềm ─────────────────────────────────────────────────────────
  'ong-gio-mem-nhom-co-bao-on': [
    `${T}/2019/09/25/resized/ong-gio-mem-co-bao-on-bong-thuy-tinh-remak_1569405189.jpg`,
  ],

  // ── Chống cháy ──────────────────────────────────────────────────────────
  'tam-panel-rockwool-chong-chay-ei60': [
    `${T}/2021/04/25/resized/sop_thumb_1619347474.jpg`,
    `${T}/2021/04/18/resized/cement-xps-thumb_1618748259.jpg`,
  ],

  // ── Băng keo nhôm ───────────────────────────────────────────────────────
  'bang-keo-nhom-soi-thuy-tinh': [
    `${T}/2018/05/21/resized/aluminium-self-adhesive-tape_1526901593.jpg`,
    `${T}/2018/06/01/resized/vai-thuy-tinh-thumb_1527848160.jpg`,
  ],
};

async function main() {
  console.log('🖼  Cập nhật ảnh từ tieuam.com...\n');

  const products = await prisma.products.findMany({
    select: { id: true, slug: true, name: true },
    orderBy: { id: 'asc' },
  });

  let updated = 0, skipped = 0;

  for (const p of products) {
    const imgs = IMAGES[p.slug];
    if (!imgs) {
      console.log(`  SKIP  [${p.id}] ${p.slug}`);
      skipped++;
      continue;
    }

    await prisma.products.update({ where: { id: p.id }, data: { images: imgs } });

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

  console.log(`\n✅ Hoàn tất: ${updated} cập nhật, ${skipped} bỏ qua.`);
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
