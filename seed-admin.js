/**
 * seed-admin.js
 * Tạo tài khoản admin mặc định trong database.
 * Chạy: node seed-admin.js
 */

const { PrismaClient } = require('./packages/database/generated-client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

async function main() {
  // 1. Đảm bảo role admin tồn tại
  const role = await prisma.roles.upsert({
    where: { code: 'admin' },
    update: {},
    create: { code: 'admin', name: 'Quản trị viên' },
  });
  console.log('✅ Role admin:', role.id);

  // 2. Hash mật khẩu
  const hash = await bcrypt.hash('Admin@123', 10);

  // 3. Tạo/cập nhật user admin
  const user = await prisma.users.upsert({
    where: { email: 'admin@remak.vn' },
    update: { password_hash: hash, is_active: true },
    create: {
      username: 'admin',
      email: 'admin@remak.vn',
      password_hash: hash,
      full_name: 'Quản Trị Viên',
      role_id: role.id,
      is_active: true,
    },
  });
  console.log('✅ Admin user:', user.email);
  console.log('');
  console.log('🔑 Đăng nhập tại: http://localhost:3000/admin/login');
  console.log('   Email   : admin@remak.vn');
  console.log('   Mật khẩu: Admin@123');
}

main()
  .catch((e) => { console.error('❌ Lỗi:', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
