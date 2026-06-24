const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  console.log('========================================================================');
  console.log('DANH SÁCH CÁC SẢN PHẨM CÓ BIẾN THỂ TRÊN LOCAL');
  console.log('========================================================================\n');

  const products = await prisma.products.findMany({
    include: {
      product_variants: {
        where: { is_active: true }
      }
    },
    orderBy: { name: 'asc' }
  });

  let totalVariableProducts = 0;
  let totalVariantsCount = 0;

  for (const p of products) {
    if (p.product_variants.length > 0) {
      totalVariableProducts++;
      totalVariantsCount += p.product_variants.length;
      console.log(`📦 [Sản phẩm cha] ID: ${p.id} - ${p.name}`);
      console.log(`   └─ Có ${p.product_variants.length} biến thể con hoạt động:`);
      p.product_variants.forEach((v, index) => {
        console.log(`      ${index + 1}. "${v.name.replace(p.name + ' - ', '')}" -> SKU: ${v.sku} | ERP Code: ${v.erp_item_code || 'Chưa map (Trống) ❌'}`);
      });
      console.log();
    }
  }

  console.log('================ TỔNG KẾT THỐNG KÊ ================');
  console.log(`- Tổng số sản phẩm cha có cấu hình biến thể: ${totalVariableProducts}`);
  console.log(`- Tổng số biến thể con hoạt động: ${totalVariantsCount}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
