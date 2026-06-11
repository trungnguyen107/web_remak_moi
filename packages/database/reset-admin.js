const { PrismaClient } = require('./generated-client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('remak@2026', 10);
  await prisma.users.updateMany({
    where: { email: 'admin@remak.vn' },
    data: { password_hash: hash }
  });
  console.log('Password reset success!');
}

main().catch(console.error).finally(async () => {
  await prisma.$disconnect();
});
