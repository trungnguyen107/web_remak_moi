const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Tìm kiếm sản phẩm Gỗ Tiêu Âm Remak ở DB Local ---');
  const products = await prisma.products.findMany({
    where: {
      name: { contains: 'Gỗ tiêu âm' }
    },
    select: {
      id: true,
      name: true,
      sku: true,
      erp_item_code: true,
      product_variants: {
        select: {
          id: true,
          name: true,
          sku: true,
          erp_item_code: true,
          variant_attributes: true
        }
      }
    }
  });

  console.log(JSON.stringify(products, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
