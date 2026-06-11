const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  // Update category slugs to match what frontend uses
  const updates = [
    { old: 'vat-lieu-cach-am', new: 'cach-am', name: 'Cách Âm' },
    { old: 'vat-lieu-cach-nhiet', new: 'cach-nhiet', name: 'Cách Nhiệt' },
    { old: 'tam-tieu-am', new: 'tieu-am', name: 'Tiêu Âm' },
  ];

  for (const u of updates) {
    try {
      const result = await p.categories.updateMany({
        where: { slug: u.old },
        data: { slug: u.new, name: u.name },
      });
      if (result.count > 0) {
        console.log(`✅ Updated: ${u.old} → ${u.new}`);
      } else {
        // Try with new slug already existing (idempotent)
        const existing = await p.categories.findUnique({ where: { slug: u.new } });
        if (existing) {
          console.log(`ℹ️  Already correct: ${u.new}`);
        } else {
          console.log(`⚠️  Not found: ${u.old}`);
        }
      }
    } catch (e) {
      console.error(`❌ Error updating ${u.old}:`, e.message);
    }
  }

  // Verify
  const cats = await p.categories.findMany({ select: { id: true, name: true, slug: true } });
  console.log('\nCurrent categories:');
  console.log(JSON.stringify(cats, null, 2));
}

main().catch(console.error).finally(() => p['$disconnect']());
