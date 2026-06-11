const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding data...');

  // Create Categories
  const cats = await Promise.all([
    prisma.categories.upsert({
      where: { slug: 'cach-am' },
      update: {},
      create: { name: 'Cách Âm', slug: 'cach-am' }
    }),
    prisma.categories.upsert({
      where: { slug: 'cach-nhiet' },
      update: {},
      create: { name: 'Cách Nhiệt', slug: 'cach-nhiet' }
    }),
    prisma.categories.upsert({
      where: { slug: 'tieu-am' },
      update: {},
      create: { name: 'Tiêu Âm', slug: 'tieu-am' }
    }),
    prisma.categories.upsert({
      where: { slug: 'bao-on' },
      update: {},
      create: { name: 'Bảo Ôn Lạnh', slug: 'bao-on' }
    })
  ]);

  // Create Products
  const products = [
    {
      name: 'Bông khoáng Rockwool Remak® cách âm chống cháy',
      slug: 'bong-khoang-rockwool-remak-cach-am',
      sku: 'RMK-RW-001',
      description: 'Bông khoáng Rockwool là vật liệu cách âm, cách nhiệt, chống cháy chuyên dụng.',
      price: 185000,
      is_active: true,
      is_featured: true,
      category_id: cats[0].id,
      images: ['https://www.tieuam.com/images/products/webp/rockwool-slab-thumb_1509763245.jpg']
    },
    {
      name: 'Mút xốp tiêu âm hình chóp Pyramid',
      slug: 'mut-xop-tieu-am-hinh-chop',
      sku: 'RMK-PYR-001',
      description: 'Mút xốp tiêu âm hình chóp chuyên dụng cho phòng thu, studio, v.v.',
      price: 45000,
      is_active: true,
      is_featured: true,
      category_id: cats[2].id,
      images: ['https://www.tieuam.com/images/products/2016/06/24/resized/mut-phang_thumb_1466732490.jpg']
    },
    {
      name: 'Tấm xốp XPS cách nhiệt Remak®',
      slug: 'tam-xop-xps-cach-nhiet',
      sku: 'RMK-XPS-001',
      description: 'Tấm xốp XPS cách nhiệt siêu nhẹ, siêu chịu lực, dùng chống nóng mái.',
      price: 95000,
      is_active: true,
      is_featured: true,
      category_id: cats[1].id,
      images: ['https://www.tieuam.com/images/products/2021/04/18/resized/cement-xps-thumb_1618748259.jpg']
    },
    {
      name: 'Ống bảo ôn cao su lạnh Superlon',
      slug: 'ong-bao-on-cao-su-lanh',
      sku: 'RMK-SL-001',
      description: 'Ống bảo ôn lưu hóa EPDM chuyên bọc đường ống đồng, chống đọng sương.',
      price: 25000,
      is_active: true,
      is_featured: false,
      category_id: cats[3].id,
      images: ['https://www.tieuam.com/images/products/2016/06/24/resized/mut-phang_thumb_1466732490.jpg']
    },
    {
      name: 'Gỗ tiêu âm đục lỗ',
      slug: 'go-tieu-am-duc-lo',
      sku: 'RMK-GTA-001',
      description: 'Gỗ tiêu âm trang trí và hút âm thanh cao cấp.',
      price: 320000,
      is_active: true,
      is_featured: true,
      category_id: cats[2].id,
      images: ['https://www.tieuam.com/images/products/2021/05/01/resized/pop_thumb_1619883493.jpg']
    }
  ];

  for (const p of products) {
    await prisma.products.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  console.log('Seeded successfully!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
