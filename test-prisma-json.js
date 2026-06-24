const { PrismaClient } = require('./packages/database/generated-client');
const prisma = new PrismaClient();

async function main() {
  console.log('Testing Prisma Json fields...');
  try {
    const categories = await prisma.categories.findMany({ take: 1 });
    const catId = categories[0].id;

    // Simulate JSON string for attributes
    const attributesString = JSON.stringify([
      { name: 'Cân nặng (kg)', values: ['>100', '>105'], usedForVariations: true }
    ]);

    // Simulate JSON string for variant_attributes
    const variantAttributesString = JSON.stringify({
      'Cân nặng (kg)': '>100'
    });

    console.log('Creating product...');
    const product = await prisma.products.create({
      data: {
        name: 'sp5-json-test',
        slug: 'sp5-json-test-' + Date.now(),
        sku: 'SP5-JSON-TEST-' + Date.now(),
        description: '',
        category_id: catId,
        price: 1000,
        stock_quantity: 10,
        attributes: attributesString, // Passing JSON string to Json column
      }
    });
    console.log('Product created successfully with JSON string. ID:', product.id);

    console.log('Creating variant...');
    const variant = await prisma.product_variants.create({
      data: {
        product_id: product.id,
        sku: 'SP5-VAR-JSON-TEST-' + Date.now(),
        name: 'sp5-var-test',
        price: 1000,
        stock_quantity: 10,
        variant_attributes: variantAttributesString, // Passing JSON string to Json column
      }
    });
    console.log('Variant created successfully with JSON string. ID:', variant.id);

    // Cleanup
    await prisma.product_variants.delete({ where: { id: variant.id } });
    await prisma.products.delete({ where: { id: product.id } });
    console.log('Test completed successfully without errors.');
  } catch (error) {
    console.error('Prisma JSON Column Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
