const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');

const ROOT = path.resolve(__dirname, '..', '..');
const requireFromRoot = createRequire(path.join(ROOT, 'package.json'));
const { PrismaClient } = requireFromRoot('C:/erpweb/packages/database/generated-client');
const prisma = new PrismaClient();
const SEED_FILE = path.join(ROOT, 'apps', 'web', 'app', 'admin', '(dashboard)', 'products', 'seed-mutgai.ts');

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

const CATEGORY_MAP = new Map([
  ['bong cách âm, cách nhiệt', 'cach-am'],
  ['cách âm, cách nhiệt', 'cach-am'],
  ['tiêu âm, tán âm', 'tieu-am'],
  ['vl chống cháy', 'chong-chay'],
  ['cơ điện lạnh, bảo ôn, ống gió', 'bao-on-lanh'],
  ['vật tư phụ', 'bao-on-lanh'],
  ['xốp cách âm, cách nhiệt', 'cach-nhiet'],
  ['tấm panel', 'cach-am'],
  ['cao su', 'bao-on-lanh'],
  ['cabin cách âm', 'cach-am'],
  ['sản phẩm decor', 'cach-am'],
]);

function pickCategorySlug(categoryName) {
  return CATEGORY_MAP.get(String(categoryName || '').trim().toLowerCase()) || 'cach-am';
}

function pickImage(product) {
  const slug = String(product.slug || '').toLowerCase();
  const name = String(product.name || '').toLowerCase();
  const text = `${slug} ${name}`;

  if (text.includes('stonewool') || text.includes('rockwool') || text.includes('bong da')) return LOCAL.rockwool;
  if (text.includes('glasswool') || text.includes('thuy tinh')) return LOCAL.glasswool;
  if (text.includes('xps') || text.includes('pir')) return LOCAL.xps;
  if (text.includes('eps') || text.includes('pe foam') || text.includes('mut') || text.includes('xop')) return LOCAL.foam;
  if (text.includes('panel') || text.includes('go ') || text.includes('cabin') || text.includes('tran') || text.includes('tam ')) return LOCAL.panel;
  if (text.includes('ong') || text.includes('tube') || text.includes('phu-kien-ong-gio') || text.includes('bao-on')) return LOCAL.tube;
  if (text.includes('gioang') || text.includes('seal') || text.includes('lo-xo-giam-chan') || text.includes('dem-cao-su')) return LOCAL.seal;
  if (text.includes('tui khi') || text.includes('foil') || text.includes('bang dinh') || text.includes('vai thuy tinh') || text.includes('luoi thuy tinh')) return LOCAL.foil;
  return LOCAL.rockwool;
}

function compileSeedProducts() {
  const raw = fs.readFileSync(SEED_FILE, 'utf8');
  const transformed = raw
    .replace(/interface ProductSeed \{[\s\S]*?\n\}/, '')
    .replace(/const products:\s*ProductSeed\[\]\s*=\s*\[/, 'const products = [')
    .replace(/export default products;\s*$/, 'return products;');

  return vm.runInNewContext(`(() => { ${transformed} })()`, {
    JSON,
    console,
    process: { env: {} },
  });
}

function parseAttributes(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  const products = compileSeedProducts();
  const categories = await prisma.categories.findMany({ select: { id: true, slug: true, name: true } });
  const brands = await prisma.brands.findMany({ select: { id: true, slug: true } });
  const remakBrand = brands.find((b) => b.slug === 'remak') || brands[0] || null;

  for (const product of products) {
    const categorySlug = pickCategorySlug(product.categoryName);
    const category = categories.find((c) => c.slug === categorySlug) || categories[0];
    if (!category) {
      throw new Error(`No category found for ${product.slug}`);
    }

    const imageUrl = pickImage(product);
    const attributes = parseAttributes(product.attributes);
    const shortDescription = product.shortDescription || product.description.slice(0, 240);

    const upserted = await prisma.products.upsert({
      where: { slug: product.slug },
      create: {
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        description: product.description,
        short_description: shortDescription,
        category_id: category.id,
        brand_id: remakBrand?.id || null,
        price: product.price || 0,
        original_price: product.price || 0,
        stock_quantity: 0,
        stock_status: 'in_stock',
        images: [imageUrl],
        attributes,
        specifications: null,
        is_featured: false,
        is_active: true,
        meta_title: product.name,
        meta_description: shortDescription,
        meta_keywords: product.name,
      },
      update: {
        sku: product.sku,
        name: product.name,
        description: product.description,
        short_description: shortDescription,
        category_id: category.id,
        brand_id: remakBrand?.id || null,
        price: product.price || 0,
        original_price: product.price || 0,
        stock_status: 'in_stock',
        images: [imageUrl],
        attributes,
        meta_title: product.name,
        meta_description: shortDescription,
        meta_keywords: product.name,
        is_active: true,
      },
    });

    await prisma.product_images.deleteMany({ where: { product_id: upserted.id } });
    await prisma.product_images.create({
      data: {
        product_id: upserted.id,
        image_url: imageUrl,
        alt_text: product.name,
        display_order: 0,
        is_featured: true,
      },
    });
  }

  console.log(`Synced ${products.length} mutgai products.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
