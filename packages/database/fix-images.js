const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const goodImages = [
  'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1621252179027-94459d278660?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop'
];

async function main() {
  const products = await prisma.product.findMany();
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const image = goodImages[i % goodImages.length];
    await prisma.product.update({
      where: { id: product.id },
      data: { images: JSON.stringify([image]) }
    });
  }
  console.log("Images updated.");
}

main().finally(() => prisma.$disconnect());
