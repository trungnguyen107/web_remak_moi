const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const LOCAL = {
  rockwool: '/images/products/rockwool.png',
  glasswool: '/images/products/glasswool.png',
  xps: '/images/products/xps_foam.png',
  foam: '/images/products/egg_foam.png',
  panel: '/images/products/wooden_panel.png',
  tube: '/images/products/rubber_tube.png',
  seal: '/images/products/rubber_seal.png',
  foil: '/images/products/bubble_foil.png',
};

const EXACT = {
  'go-tieu-am-duc-lo': LOCAL.panel,
  'go-tieu-am-xe-ranh-remak': LOCAL.panel,
  'go-tieu-am-duc-lo-tieu-chuan': LOCAL.panel,
  'go-tieu-am-fineline-slats-acoustic': LOCAL.panel,
  'tam-tieu-am-remak-acoustic-sonic': LOCAL.panel,
  'tam-tuong-can-am-remak-soundoff-barrier': LOCAL.panel,
  'tam-cach-am-tuong-sieu-nhe-remak-ultralight': LOCAL.xps,
  'tam-cach-nhiet-cat-tuong': LOCAL.foil,
  'tam-cach-am-tuong-cat-tuong': LOCAL.xps,
  'tam-panel-eps-cach-nhiet-50mm': LOCAL.panel,
  'tam-panel-rockwool-chong-chay': LOCAL.panel,
  'tam-panel-rockwool-chong-chay-ei60': LOCAL.panel,
  'tam-chong-chay-csb': LOCAL.panel,
  'bong-gom-ceramic-chiu-nhiet': LOCAL.rockwool,
  'bong-gom-ceramic-fiber': LOCAL.rockwool,
  'bong-tieu-am-ecowhite': LOCAL.foam,
  'mut-phang-tieu-am-remak': LOCAL.foam,
  'mut-kim-tu-thap-tieu-am': LOCAL.foam,
  'mut-trung-tieu-am': LOCAL.foam,
  'mut-trung-tieu-am-gai': LOCAL.foam,
  'mut-goc-tieu-am-bass-trap': LOCAL.foam,
  'tam-bong-thuy-tinh-remak': LOCAL.glasswool,
  'bong-thuy-tinh-remak-glasswool': LOCAL.glasswool,
  'bong-thuy-tinh-dang-ong-remak': LOCAL.tube,
  'bong-thuy-tinh-glasswool-khong-bac': LOCAL.glasswool,
  'bong-khoang-dang-ong-remak-rockwool': LOCAL.tube,
  'ong-bong-khoang-rockwool-co-bac': LOCAL.tube,
  'ong-bao-on-cao-su-luu-hoa': LOCAL.tube,
  'ong-gio-mem-nhom-co-bao-on': LOCAL.tube,
  'gioang-cao-su-chu-v-cach-am-cua-ra-vao': LOCAL.seal,
  'tui-khi-cach-nhiet-cat-tuong': LOCAL.foil,
  'bang-keo-nhom-soi-thuy-tinh': LOCAL.foil,
  'xop-xps-remak-cach-nhiet-chong-tham': LOCAL.xps,
  'xop-eps-cach-nhiet-cach-am': LOCAL.foam,
  'xop-pe-cach-nhiet-cach-am-chong-soc': LOCAL.foam,
  'cabin-cach-am-easypod': LOCAL.panel,
  'cabin-cach-am-silence-booth': LOCAL.panel,
};

function pickImage(product) {
  const slug = String(product.slug || '').toLowerCase();
  const name = String(product.name || '').toLowerCase();
  const text = `${slug} ${name}`;

  if (EXACT[slug]) return EXACT[slug];

  if (text.includes('bong gốm') || text.includes('bong gom') || text.includes('ceramic')) return LOCAL.rockwool;
  if (text.includes('glasswool') || text.includes('thuy tinh')) return LOCAL.glasswool;
  if (text.includes('rockwool') || text.includes('bong khoang')) return LOCAL.rockwool;
  if (text.includes('xps')) return LOCAL.xps;
  if (text.includes('eps') || text.includes('mut xop') || text.includes('xop')) return LOCAL.foam;
  if (text.includes('panel')) return LOCAL.panel;
  if (text.includes('ong') || text.includes('tube')) return LOCAL.tube;
  if (text.includes('gioang') || text.includes('seal')) return LOCAL.seal;
  if (text.includes('tui khi') || text.includes('foil') || text.includes('bang keo')) return LOCAL.foil;
  return LOCAL.rockwool;
}

async function main() {
  const products = await prisma.product.findMany();
  for (const product of products) {
    const imagePath = pickImage(product);
    await prisma.product.update({
      where: { id: product.id },
      data: { images: JSON.stringify([imagePath]) },
    });
  }
  console.log(`Updated ${products.length} products with local images.`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
}).finally(() => prisma.$disconnect());
