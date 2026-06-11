const { prisma } = require('./dist');

async function test() {
  try {
    const products = await prisma.products.findMany({ take: 5 });
    console.log("Products in DB:", products.length);
    if (products.length > 0) {
       console.log("First product id:", products[0].id);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

test();
