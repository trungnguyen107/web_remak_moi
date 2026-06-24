const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  const parentProductId = 135; // Bông gốm Ceramic Fiber làm sản phẩm cha
  
  console.log('Xóa các biến thể cũ nếu có...');
  await prisma.product_variants.deleteMany({
    where: { product_id: parentProductId }
  });

  const variantsData = [
    {
      name: "Bông gốm Ceramic 2.5cm T300 (8 tấm/hộp)",
      erp_item_code: "1202006",
      sku: "RMK-CER-1202006",
      price: 250000, // Giá giả định, bạn có thể đồng bộ giá sau
      attributes: { "Độ dày": "2.5cm", "Tỉ trọng": "T300", "Quy cách": "8 tấm/hộp" }
    },
    {
      name: "Bông gốm Ceramic 2cm T370 (10 tấm/hộp - 600 x 900)",
      erp_item_code: "1202005",
      sku: "RMK-CER-1202005",
      price: 280000,
      attributes: { "Độ dày": "2cm", "Tỉ trọng": "T370", "Quy cách": "10 tấm/hộp - 600 x 900" }
    },
    {
      name: "Bông gốm Ceramic 5cm T370 (4 tấm/hộp - 600 x 1200)",
      erp_item_code: "1202004",
      sku: "RMK-CER-1202004",
      price: 450000,
      attributes: { "Độ dày": "5cm", "Tỉ trọng": "T370", "Quy cách": "4 tấm/hộp - 600 x 1200" }
    },
    {
      name: "Bông gốm Ceramic 2cm T370 (10 tấm/hộp - 600 x 1200)",
      erp_item_code: "1202003",
      sku: "RMK-CER-1202003",
      price: 320000,
      attributes: { "Độ dày": "2cm", "Tỉ trọng": "T370", "Quy cách": "10 tấm/hộp - 600 x 1200" }
    },
    {
      name: "Bông gốm Ceramic 5cm T220 (4 tấm/thùng - 600 x 1200)",
      erp_item_code: "1202002",
      sku: "RMK-CER-1202002",
      price: 380000,
      attributes: { "Độ dày": "5cm", "Tỉ trọng": "T220", "Quy cách": "4 tấm/thùng - 600 x 1200" }
    },
    {
      name: "Bông gốm Ceramic 2cm T220 (10 tấm/hộp - 600 x 1200)",
      erp_item_code: "1202001",
      sku: "RMK-CER-1202001",
      price: 220000,
      attributes: { "Độ dày": "2cm", "Tỉ trọng": "T220", "Quy cách": "10 tấm/hộp - 600 x 1200" }
    },
    {
      name: "Bông gốm Ceramic 2cm T300 (10 Tấm/hộp - 600 x 1200)",
      erp_item_code: "1201006",
      sku: "RMK-CER-1201006",
      price: 240000,
      attributes: { "Độ dày": "2cm", "Tỉ trọng": "T300", "Quy cách": "10 Tấm/hộp - 600 x 1200" }
    },
    {
      name: "Bông gốm Ceramic 5cm T300 (4 Tấm/hộp - 600 x 1200)",
      erp_item_code: "1201005",
      sku: "RMK-CER-1201005",
      price: 400000,
      attributes: { "Độ dày": "5cm", "Tỉ trọng": "T300", "Quy cách": "4 Tấm/hộp - 600 x 1200" }
    }
  ];

  console.log(`Đang tạo 8 biến thể cho sản phẩm Bông gốm Ceramic (ID: ${parentProductId})...`);
  
  for (const data of variantsData) {
    const created = await prisma.product_variants.create({
      data: {
        product_id: parentProductId,
        name: data.name,
        sku: data.sku,
        erp_item_code: data.erp_item_code,
        price: data.price,
        stock_quantity: 100, // Tồn kho mặc định
        variant_attributes: data.attributes,
        is_active: true
      }
    });
    console.log(`   + Đã tạo biến thể: "${created.name}" -> ERP Code: ${created.erp_item_code}`);
  }

  // Cập nhật lại sản phẩm cha là dạng biến thể (nếu cần thiết)
  await prisma.products.update({
    where: { id: parentProductId },
    data: {
      erp_item_code: null, // Biến thể con sẽ tự gánh mã ERP riêng
      attributes: {
        "Độ dày": ["2cm", "2.5cm", "5cm"],
        "Tỉ trọng": ["T220", "T300", "T370"]
      }
    }
  });

  console.log('\n🎉 Hoàn thành tạo 8 biến thể Bông gốm Ceramic!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
