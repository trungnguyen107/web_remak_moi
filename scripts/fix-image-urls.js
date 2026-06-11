const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  // Get all product_images with localhost URLs
  const images = await p.product_images.findMany({
    where: { image_url: { contains: 'localhost' } },
  });

  console.log(`Found ${images.length} images to update`);

  for (const img of images) {
    // Convert http://localhost:4000/uploads/filename.png → /uploads/filename.png
    const newUrl = img.image_url.replace(/^https?:\/\/localhost:\d+/, '');
    await p.product_images.update({
      where: { id: img.id },
      data: { image_url: newUrl },
    });
    console.log(`✅ ${img.image_url} → ${newUrl}`);
  }

  console.log('\n🎉 Done!');
}

main().catch(console.error).finally(() => p['$disconnect']());
