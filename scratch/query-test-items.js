const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Tìm sản phẩm biến thể có erp_item_code ---');
  const variants = await prisma.product_variants.findMany({
    where: {
      erp_item_code: { not: null }
    },
    take: 5,
    select: {
      id: true,
      product_id: true,
      name: true,
      sku: true,
      erp_item_code: true,
      products: {
        select: {
          name: true
        }
      }
    }
  });

  console.log('Variants found:', JSON.stringify(variants, null, 2));
  
  if (variants.length === 0) {
    console.log('\n--- Tìm sản phẩm cha có erp_item_code để test fallback ---');
    const products = await prisma.products.findMany({
      where: {
        erp_item_code: { not: null },
        product_variants: { some: {} }
      },
      take: 5,
      select: {
        id: true,
        name: true,
        sku: true,
        erp_item_code: true,
        product_variants: {
          take: 1,
          select: {
            id: true,
            name: true
          }
        }
      }
    });
    console.log('Products found (for fallback test):', JSON.stringify(products, null, 2));
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
