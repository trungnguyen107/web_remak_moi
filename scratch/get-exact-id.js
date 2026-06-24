const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  const p = await prisma.products.findFirst({
    where: {
      name: { contains: 'Bông Khoáng Rockwool Thái Lan' }
    },
    select: {
      id: true,
      name: true,
      product_variants: {
        select: {
          id: true,
          name: true,
          erp_item_code: true
        }
      }
    }
  });
  console.log('Product Found:', JSON.stringify(p, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
