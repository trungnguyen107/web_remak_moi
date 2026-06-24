const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Kiểm tra cấu trúc trường attributes của sản phẩm ---');
  const products = await prisma.products.findMany({
    where: {
      attributes: { not: null }
    },
    take: 5,
    select: {
      id: true,
      name: true,
      attributes: true
    }
  });

  for (const p of products) {
    console.log(`\nSản phẩm ID: ${p.id} - ${p.name}`);
    console.log('Attributes Raw Type:', typeof p.attributes);
    console.log('Attributes Value:', JSON.stringify(p.attributes, null, 2));
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
