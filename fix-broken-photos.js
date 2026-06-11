/**
 * Thay thế đúng 2 photo ID bị xóa khỏi Unsplash:
 *   1590483838237-774f8ff4cc2b  → 1504307651254-35680f356dfd  (insulation)
 *   1617791160588-241658ad943d  → 1581092160562-40aa08e78837  (industrial)
 */
const { PrismaClient } = require('./packages/database/generated-client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

const Q = '?q=80&w=800&auto=format&fit=crop';
const BROKEN_MAP = {
  [`https://images.unsplash.com/photo-1590483838237-774f8ff4cc2b${Q}`]:
    `https://images.unsplash.com/photo-1504307651254-35680f356dfd${Q}`,
  [`https://images.unsplash.com/photo-1617791160588-241658ad943d${Q}`]:
    `https://images.unsplash.com/photo-1581092160562-40aa08e78837${Q}`,
};

function fixUrls(arr) {
  return arr.map(url => BROKEN_MAP[url] || url);
}

async function main() {
  const imgRows = await prisma.product_images.findMany({
    where: {
      image_url: { in: Object.keys(BROKEN_MAP) },
    },
    include: { products: { select: { id: true, slug: true, name: true, images: true } } },
  });

  const productIds = [...new Set(imgRows.map(r => r.product_id))];
  console.log(`Cần fix ${productIds.length} sản phẩm: ${imgRows.map(r => r.products.slug).join(', ')}\n`);

  for (const pid of productIds) {
    const product = imgRows.find(r => r.product_id === pid).products;

    // Fix JSON field
    let jsonImgs = [];
    if (Array.isArray(product.images)) jsonImgs = product.images;
    else if (typeof product.images === 'string') {
      try { jsonImgs = JSON.parse(product.images); } catch {}
    }
    const fixedJson = fixUrls(jsonImgs);

    await prisma.products.update({
      where: { id: pid },
      data: { images: fixedJson },
    });

    // Fix product_images rows
    const rows = imgRows.filter(r => r.product_id === pid);
    for (const row of rows) {
      const newUrl = BROKEN_MAP[row.image_url];
      if (newUrl) {
        await prisma.product_images.update({
          where: { id: row.id },
          data: { image_url: newUrl },
        });
      }
    }

    console.log(`✓ [${pid}] ${product.name}`);
  }

  console.log('\n✅ Xong.');
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
