const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const imageMapping = {
  'bong-khoang-rockwool': '/images/products/rockwool.png',
  'bong-khoang-dang-tam-rockwool-80kg': '/images/products/rockwool.png',
  'go-tieu-am-duc-lo': '/images/products/wooden_panel.png',
  'go-tieu-am-xe-ranh-remak': '/images/products/wooden_panel.png',
  'ong-bao-on-cao-su-luu-hoa': '/images/products/rubber_tube.png',
  'ong-gio-mem-nhom-co-bao-on': '/images/products/rubber_tube.png',
  'mut-xop-tieu-am-phong-thu': '/images/products/egg_foam.png',
  'mut-trung-tieu-am-gai': '/images/products/egg_foam.png',
  'tam-xop-cach-nhiet-xps-foam': '/images/products/xps_foam.png',
  'tam-panel-eps-cach-nhiet-50mm': '/images/products/xps_foam.png',
  'gioang-cao-su-chu-v-cach-am-cua-ra-vao': '/images/products/rubber_seal.png',
  'tui-khi-cach-nhiet-cat-tuong': '/images/products/bubble_foil.png',
  'bong-thuy-tinh-glasswool-khong-bac': '/images/products/glasswool.png',
  'bang-keo-nhom-soi-thuy-tinh': '/images/products/bubble_foil.png', // Temporary fallback
};

async function main() {
  const products = await prisma.product.findMany();
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const imagePath = imageMapping[product.slug] || '/images/products/rockwool.png';
    await prisma.product.update({
      where: { id: product.id },
      data: { images: JSON.stringify([imagePath]) }
    });
  }
  console.log("Realistic local images updated in DB.");
}

main().finally(() => prisma.$disconnect());
