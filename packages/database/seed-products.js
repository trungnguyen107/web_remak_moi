const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const category = await prisma.category.upsert({
    where: { slug: 'vat-lieu-cach-am' },
    update: {},
    create: {
      name: 'Vật Liệu Cách Âm',
      slug: 'vat-lieu-cach-am',
      description: 'Các loại vật liệu tiêu âm, cách âm',
      isActive: true
    }
  });

  await prisma.product.upsert({
    where: { slug: 'mut-trung-tieu-am' },
    update: {},
    create: {
      sku: 'MUT-TRUNG-001',
      name: 'Mút trứng tiêu âm',
      slug: 'mut-trung-tieu-am',
      description: 'Mút hột gà tiêu âm chất lượng cao',
      shortDescription: 'Hút âm, giảm vọng hiệu quả.',
      price: 150000,
      categoryId: category.id,
      stockQuantity: 100,
      isFeatured: true,
      isActive: true
    }
  });

  await prisma.product.upsert({
    where: { slug: 'bong-khoang-rockwool' },
    update: {},
    create: {
      sku: 'ROCKWOOL-001',
      name: 'Bông khoáng Rockwool',
      slug: 'bong-khoang-rockwool',
      description: 'Bông khoáng cách âm cách nhiệt',
      shortDescription: 'Vật liệu cách âm, cách nhiệt.',
      price: 250000,
      categoryId: category.id,
      stockQuantity: 50,
      isFeatured: true,
      isActive: true
    }
  });

  console.log('Seeded products!');
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
