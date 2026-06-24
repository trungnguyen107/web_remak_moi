const { PrismaClient } = require('./packages/database/generated-client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:123456@localhost:5432/remak_vn?schema=public' } },
});

function splitSql(sqlText) {
  const statements = [];
  let current = '';
  let inDollarQuote = false;
  let inSingleQuote = false;
  
  let i = 0;
  while (i < sqlText.length) {
    const char = sqlText[i];
    const nextChar = sqlText[i + 1];
    
    // Handle dollar quoting $$
    if (char === '$' && nextChar === '$') {
      inDollarQuote = !inDollarQuote;
      current += '$$';
      i += 2;
      continue;
    }
    
    // Handle single quote '
    if (char === "'" && !inDollarQuote) {
      inSingleQuote = !inSingleQuote;
    }
    
    // Split at semicolon if not inside any quote
    if (char === ';' && !inDollarQuote && !inSingleQuote) {
      statements.push(current.trim());
      current = '';
    } else {
      current += char;
    }
    i++;
  }
  if (current.trim()) {
    statements.push(current.trim());
  }
  return statements;
}

async function main() {
  console.log('Đang đọc file SQL seed...');
  const sqlPath = path.join(__dirname, 'db', 'seed_products_full.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  console.log('Đang phân tích cú pháp các lệnh SQL...');
  const rawStatements = splitSql(sql);
  
  // Lọc bỏ các câu lệnh trống hoặc chỉ chứa comment
  const statements = rawStatements.filter(stmt => {
    const cleaned = stmt.replace(/--.*$/gm, '').trim();
    return cleaned.length > 0;
  });

  console.log(`Tìm thấy ${statements.length} câu lệnh SQL hợp lệ. Bắt đầu thực thi...`);
  
  for (let idx = 0; idx < statements.length; idx++) {
    const stmt = statements[idx];
    const displaySnippet = stmt.split('\n')[0].substring(0, 80) + '...';
    console.log(`[${idx + 1}/${statements.length}] Đang chạy: ${displaySnippet}`);
    
    try {
      await prisma.$executeRawUnsafe(stmt);
    } catch (err) {
      console.error(`❌ Lỗi tại câu lệnh thứ ${idx + 1}:`);
      console.error(stmt);
      throw err;
    }
  }
  
  console.log('✅ Tất cả câu lệnh SQL đã được thực thi thành công!');
  
  const count = await prisma.products.count();
  console.log(`Tổng số sản phẩm hiện tại trong cơ sở dữ liệu: ${count}`);
}

main()
  .catch((e) => {
    console.error('❌ Lỗi thực thi seed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
