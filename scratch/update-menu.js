const { prisma } = require('../packages/database/dist');

async function main() {
  const newMenu = [
    { id: 1, label: 'Trang chủ', url: '/' },
    { id: 2, label: 'Sản phẩm', url: '/san-pham' },
    { id: 1782095178230, label: 'Tin tức', url: '/tin-tuc' }
  ];

  await prisma.system_settings.update({
    where: { setting_key: 'header_menu' },
    data: { setting_value: JSON.stringify(newMenu) }
  });

  console.log('Successfully updated header_menu in database!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
