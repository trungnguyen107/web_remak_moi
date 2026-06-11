const { PrismaClient } = require('./packages/database');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5433/remak_vn?schema=public' } },
});

const PRODUCT_IMAGES = {
  // Using only 4 confirmed-working Unsplash IDs — varied per product for visual differentiation
  // photo-1504307651254 = insulation install  | photo-1558618666 = acoustic foam panels
  // photo-1598928636135 = construction mat    | photo-1503708928676 = building/panels
  'bong-khoang-cach-am-rockwool-50mm': [
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=800&q=80',
  ],
  'tam-mut-xop-tieu-am-melamine-40mm': [
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    'https://images.unsplash.com/photo-1503708928676-1cb796a0891e?w=800&q=80',
  ],
  'tam-xps-cach-nhiet-chong-tham-50mm': [
    'https://images.unsplash.com/photo-1503708928676-1cb796a0891e?w=800&q=80',
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
  ],
  'panel-cach-am-eps-sandwich-60mm': [
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=800&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
  ],
  'bong-thuy-tinh-cach-am-glasswool-30mm': [
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
    'https://images.unsplash.com/photo-1503708928676-1cb796a0891e?w=800&q=80',
  ],
  'foam-pu-phun-cach-nhiet-mai-ton': [
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=800&q=80',
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
  ],
  'tham-cao-su-non-cach-rung-5mm': [
    'https://images.unsplash.com/photo-1503708928676-1cb796a0891e?w=800&q=80',
    'https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=800&q=80',
  ],
  'tam-nhom-phan-xa-nhiet-radiant-barrier': [
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
  ],
};

async function main() {
  const products = await prisma.products.findMany({
    include: { product_images: true },
    orderBy: { id: 'asc' },
  });

  console.log('\nFound', products.length, 'products:\n');
  for (const p of products) {
    console.log(' [' + p.id + '] ' + p.slug + ' — ' + p.product_images.length + ' image(s)');
  }

  console.log('\nUpdating images...\n');

  for (const p of products) {
    const imgs = PRODUCT_IMAGES[p.slug];
    if (!imgs) { console.log('  SKIP', p.slug); continue; }

    await prisma.product_images.deleteMany({ where: { product_id: p.id } });

    for (let i = 0; i < imgs.length; i++) {
      await prisma.product_images.create({
        data: {
          product_id: p.id,
          image_url: imgs[i],
          display_order: i,
          alt_text: p.name,
        },
      });
    }
    console.log('  OK  ', p.slug, '→', imgs.length, 'image(s)');
  }

  console.log('\nDone.\n');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
