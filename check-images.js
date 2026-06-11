const { PrismaClient } = require('./packages/database/generated-client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

async function main() {
  const products = await prisma.products.findMany({
    select: { id: true, slug: true, name: true, images: true },
    orderBy: { id: 'asc' },
  });

  const imgRows = await prisma.product_images.findMany({
    select: { product_id: true, image_url: true, display_order: true },
    orderBy: [{ product_id: 'asc' }, { display_order: 'asc' }],
  });

  const imgMap = {};
  imgRows.forEach(r => {
    if (!imgMap[r.product_id]) imgMap[r.product_id] = [];
    imgMap[r.product_id].push(r.image_url);
  });

  console.log('\n=== Product Images Status ===\n');
  products.forEach(p => {
    let jsonImgs = [];
    if (Array.isArray(p.images)) jsonImgs = p.images.filter(Boolean);
    else if (typeof p.images === 'string') {
      try { jsonImgs = JSON.parse(p.images).filter(Boolean); } catch {}
    }
    const tableImgs = imgMap[p.id] || [];
    const status = tableImgs.length > 0 ? `TABLE:${tableImgs.length}` : jsonImgs.length > 0 ? `JSON:${jsonImgs.length}` : '✗ NO IMAGE';
    console.log(`[${p.id}] ${status.padEnd(12)} ${p.slug}`);
  });
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
