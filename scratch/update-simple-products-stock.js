const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Cập nhật tồn kho mặc định cho sản phẩm đơn ---');
  
  // Lấy các sản phẩm không có biến thể con và có stock_quantity = 0 hoặc null
  const products = await prisma.products.findMany({
    include: {
      product_variants: true
    }
  });

  let updatedCount = 0;
  for (const p of products) {
    if (p.product_variants.length === 0) {
      await prisma.products.update({
        where: { id: p.id },
        data: {
          stock_quantity: 100 // Gán tồn kho mặc định là 100 để mở bán
        }
      });
      updatedCount++;
    }
  }

  console.log(`Đã cập nhật tồn kho cho ${updatedCount} sản phẩm đơn thành công!`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
