const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  await prisma.user.update({
    where: { username: 'admin' },
    data: {
      email: 'admin@remak.vn',
      passwordHash: hashedPassword,
      isActive: true
    }
  });

  const custPassword = await bcrypt.hash('khachhang123', 10);
  await prisma.customer.upsert({
    where: { email: 'khachhang@gmail.com' },
    update: { passwordHash: custPassword, isActive: true },
    create: {
      email: 'khachhang@gmail.com',
      fullName: 'Khách hàng Demo',
      passwordHash: custPassword,
      isActive: true
    }
  });

  console.log('Seeded successfully!');
}

main().finally(() => prisma.$disconnect());
