const { PrismaClient } = require('./packages/database/generated-client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

async function main() {
  const rows = await prisma.product_images.findMany({
    include: { products: { select: { slug: true } } },
    orderBy: [{ product_id: 'asc' }, { display_order: 'asc' }],
  });

  rows.forEach(r => {
    console.log(`[${r.product_id}] ${r.products.slug}`);
    console.log(`   ${r.image_url}`);
  });
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
