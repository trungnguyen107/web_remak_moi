const { PrismaClient } = require('./packages/database');
const p = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5433/remak_vn?schema=public' } },
});

async function main() {
  const posts = await p.blog_posts.findMany({
    select: { id: true, title: true, slug: true, status: true },
    orderBy: { id: 'asc' },
  });
  console.log('\n=== BLOG POSTS ===');
  posts.forEach(a => console.log(a.id, a.status, '|', a.title));

  const products = await p.products.findMany({
    select: { id: true, name: true, slug: true, price: true },
    orderBy: { id: 'asc' },
  });
  console.log('\n=== PRODUCTS ===');
  products.forEach(pr => console.log(pr.id, '|', pr.name, '|', pr.price));
}

main().catch(console.error).finally(() => p.$disconnect());
