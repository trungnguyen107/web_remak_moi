/**
 * sync-images.js — Đồng bộ hình ảnh từ JSON field sang bảng product_images
 * Chạy: node sync-images.js
 */
const { PrismaClient } = require('./packages/database/generated-client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

async function main() {
  console.log('🔄 Đồng bộ hình ảnh từ JSON field sang bảng product_images...\n');

  const products = await prisma.products.findMany({
    select: { id: true, slug: true, name: true, images: true },
    orderBy: { id: 'asc' },
  });

  let updated = 0;
  let skipped = 0;

  for (const p of products) {
    let imgs = [];
    if (Array.isArray(p.images)) {
      imgs = p.images.filter(Boolean);
    } else if (typeof p.images === 'string') {
      try { imgs = JSON.parse(p.images).filter(Boolean); } catch { /* skip */ }
    }

    if (!imgs.length) {
      console.log(`  SKIP  [${p.id}] ${p.slug} — không có ảnh`);
      skipped++;
      continue;
    }

    // Xóa ảnh cũ trong bảng product_images
    await prisma.product_images.deleteMany({ where: { product_id: p.id } });

    // Thêm ảnh mới
    await prisma.product_images.createMany({
      data: imgs.map((url, idx) => ({
        product_id: p.id,
        image_url: url,
        alt_text: p.name,
        display_order: idx,
        is_featured: idx === 0,
      })),
    });

    console.log(`  ✓     [${p.id}] ${p.name} — ${imgs.length} ảnh`);
    updated++;
  }

  console.log(`\n✅ Hoàn tất: ${updated} sản phẩm đã đồng bộ, ${skipped} bỏ qua.`);
}

main()
  .catch(e => { console.error('❌ Lỗi:', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
