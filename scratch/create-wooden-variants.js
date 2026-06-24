const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  const parentProductId = 102; // Gỗ tiêu âm xẻ rãnh Remak làm sản phẩm cha
  
  console.log('Xóa các biến thể cũ của sản phẩm cha ID 102...');
  await prisma.product_variants.deleteMany({
    where: { product_id: parentProductId }
  });

  const variantsData = [
    {
      name: "Gỗ tiêu âm Remak 9mm phủ Melamin",
      erp_item_code: "2801001",
      sku: "RMK-WD-2801001",
      price: 245000,
      attributes: { "Độ dày": "9mm", "Loại gỗ": "Melamin Thường" }
    },
    {
      name: "Gỗ tiêu âm Remak 9mm phủ Melamin lõi xanh",
      erp_item_code: "2801002",
      sku: "RMK-WD-2801002",
      price: 265000,
      attributes: { "Độ dày": "9mm", "Loại gỗ": "Melamin Lõi xanh" }
    },
    {
      name: "Gỗ tiêu âm Remak 12mm phủ Melamin",
      erp_item_code: "2801003",
      sku: "RMK-WD-2801003",
      price: 285000,
      attributes: { "Độ dày": "12mm", "Loại gỗ": "Melamin Thường" }
    },
    {
      name: "Gỗ tiêu âm Remak 12mm phủ Melamin lõi xanh",
      erp_item_code: "2801004",
      sku: "RMK-WD-2801004",
      price: 305000,
      attributes: { "Độ dày": "12mm", "Loại gỗ": "Melamin Lõi xanh" }
    },
    {
      name: "Gỗ tiêu âm Remak 15mm phủ Melamin",
      erp_item_code: "2801005",
      sku: "RMK-WD-2801005",
      price: 325000,
      attributes: { "Độ dày": "15mm", "Loại gỗ": "Melamin Thường" }
    },
    {
      name: "Gỗ tiêu âm Remak 15mm phủ Melamin lõi xanh",
      erp_item_code: "2801006",
      sku: "RMK-WD-2801006",
      price: 345000,
      attributes: { "Độ dày": "15mm", "Loại gỗ": "Melamin Lõi xanh" }
    },
    {
      name: "Gỗ tiêu âm Remak 17mm phủ Melamin",
      erp_item_code: "2801007",
      sku: "RMK-WD-2801007",
      price: 365000,
      attributes: { "Độ dày": "17mm", "Loại gỗ": "Melamin Thường" }
    },
    {
      name: "Gỗ tiêu âm Remak 17mm phủ Melamin lõi xanh",
      erp_item_code: "2801008",
      sku: "RMK-WD-2801008",
      price: 385000,
      attributes: { "Độ dày": "17mm", "Loại gỗ": "Melamin Lõi xanh" }
    }
  ];

  console.log(`Đang tạo 8 biến thể Gỗ tiêu âm Remak phủ Melamin...`);
  
  for (const data of variantsData) {
    await prisma.product_variants.create({
      data: {
        product_id: parentProductId,
        name: data.name,
        sku: data.sku,
        erp_item_code: data.erp_item_code,
        price: data.price,
        stock_quantity: 100, // Còn hàng
        variant_attributes: data.attributes,
        is_active: true
      }
    });
    console.log(`   + Đã tạo: "${data.name}" -> ERP Code: ${data.erp_item_code}`);
  }

  // Cập nhật lại thuộc tính của sản phẩm cha để hiển thị giao diện lựa chọn
  await prisma.products.update({
    where: { id: parentProductId },
    data: {
      erp_item_code: null, // Rút mã ERP cha ra vì đã chuyển sang các biến thể con gánh mã riêng
      attributes: {
        "Độ dày": ["9mm", "12mm", "15mm", "17mm"],
        "Loại gỗ": ["Melamin Thường", "Melamin Lõi xanh"]
      }
    }
  });

  console.log('\n🎉 Hoàn thành đối khớp và tạo 8 biến thể Gỗ tiêu âm Remak phủ Melamin!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
