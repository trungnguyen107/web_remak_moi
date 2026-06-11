const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const author = await prisma.user.findFirst({ where: { username: 'admin' } });
  const category = await prisma.blogCategory.upsert({
    where: { slug: 'kien-thuc-chuyen-mon' },
    update: {},
    create: {
      name: 'Kiến thức chuyên môn',
      slug: 'kien-thuc-chuyen-mon',
      description: 'Bài viết tư vấn kỹ thuật',
      isActive: true
    }
  });

  if (!author) throw new Error('Admin user not found');

  await prisma.blogPost.upsert({
    where: { slug: 'huong-dan-thi-cong-tieu-am' },
    update: {},
    create: {
      title: 'Hướng dẫn thi công tiêu âm đúng chuẩn',
      slug: 'huong-dan-thi-cong-tieu-am',
      excerpt: 'Cách thi công tiêu âm cơ bản cho công trình.',
      content: '<p>Đây là bài viết hướng dẫn chi tiết cách thi công tiêu âm cho phòng thu, rạp chiếu phim tại gia...</p>',
      categoryId: category.id,
      authorId: author.id,
      status: 'published',
      publishedAt: new Date()
    }
  });

  await prisma.blogPost.upsert({
    where: { slug: 'cach-nhiet-cho-mai-ton' },
    update: {},
    create: {
      title: 'Giải pháp cách nhiệt cho mái tôn mùa hè',
      slug: 'cach-nhiet-cho-mai-ton',
      excerpt: 'Chống nóng mái tôn hiệu quả.',
      content: '<p>Cách nhiệt mái tôn là vấn đề đau đầu của nhiều gia đình. Bài viết này sẽ giúp bạn...</p>',
      categoryId: category.id,
      authorId: author.id,
      status: 'published',
      publishedAt: new Date()
    }
  });

  console.log('Seeded blog posts!');
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
