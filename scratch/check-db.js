const { prisma } = require('../packages/database/dist');

async function main() {
  const products = await prisma.products.findMany({
    select: { id: true, name: true, slug: true, sku: true }
  });
  console.log('Products:', products);
}

main().catch(console.error).finally(() => prisma.$disconnect());
