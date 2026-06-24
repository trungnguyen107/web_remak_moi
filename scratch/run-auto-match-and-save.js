const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();
const fetch = require('node-fetch');

// Cấu hình kết nối ERPNext
const erpUrl = "https://we.remak.vn";
const apiKey = "6a739b7e1a989e3";
const apiSecret = "730114e4201dbef";

// Hàm chuẩn hóa từ khóa tiếng Việt để đối sánh tốt hơn
function normalizeTokens(text) {
  if (!text) return [];
  let cleaned = text.toLowerCase()
    .replace(/remak[®™]?/g, '')
    .replace(/\bvn\b/g, '')
    .replace(/\bchính hãng\b/g, '')
    .replace(/\([^)]*\)/g, ' ') // Xóa chữ trong ngoặc đơn
    .replace(/-t(\d+)/gi, ' t$1')
    .replace(/\bt-(\d+)/gi, 't$1')
    // Thay thế các ký tự đặc biệt
    .replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = cleaned.split(' ').filter(Boolean);
  
  // Danh sách stop words loại bỏ khi so khớp
  const stopwords = new Set(['va', 'trong', 'loai', 'day', 'cua', 'cho', 'cuon', 'ong', 'ban', 'mat', 'bac', 'kg', 'x', 'm3', 'm2', 'tam']);
  return words.filter(w => w.length > 1 && !stopwords.has(w));
}

function jaccardSimilarity(tokens1, tokens2) {
  if (tokens1.length === 0 || tokens2.length === 0) return 0;
  const s1 = new Set(tokens1);
  const s2 = new Set(tokens2);
  let intersectionSize = 0;
  for (const item of s1) {
    if (s2.has(item)) {
      intersectionSize++;
    }
  }
  const unionSize = s1.size + s2.size - intersectionSize;
  return unionSize === 0 ? 0 : intersectionSize / unionSize;
}

async function fetchAllErpItems() {
  const itemsList = [];
  let start = 0;
  const limit = 500;
  let hasMore = true;

  console.log('Đang tải danh sách Item từ ERPNext (we.remak.vn)...');

  while (hasMore) {
    try {
      const fieldsJson = JSON.stringify(['item_code', 'item_name']);
      const url = `${erpUrl}/api/resource/Item?fields=${encodeURIComponent(fieldsJson)}&limit_page_length=${limit}&limit_start=${start}`;
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `token ${apiKey}:${apiSecret}`,
          'Accept': 'application/json',
        }
      });

      if (!res.ok) {
        break;
      }

      const json = await res.json();
      const data = json.data || [];
      itemsList.push(...data);

      if (data.length < limit) {
        hasMore = false;
      } else {
        start += limit;
      }
    } catch (err) {
      console.error(err.message);
      break;
    }
  }
  return itemsList;
}

async function main() {
  const erpItems = await fetchAllErpItems();
  if (erpItems.length === 0) {
    console.error('Không lấy được dữ liệu từ ERPNext.');
    return;
  }

  const erpWithTokens = erpItems.map(item => ({
    item_code: item.item_code,
    item_name: item.item_name,
    tokens: normalizeTokens(item.item_name),
  }));

  console.log('\nĐang lấy danh sách sản phẩm và biến thể ở local...');
  const products = await prisma.products.findMany({
    include: {
      product_variants: {
        where: { is_active: true }
      }
    }
  });

  let variantUpdates = 0;
  let productUpdates = 0;

  for (const p of products) {
    // 1. Đồng bộ biến thể
    if (p.product_variants.length > 0) {
      for (const v of p.product_variants) {
        let variantAttrVals = [];
        if (v.variant_attributes) {
          try {
            const attrs = typeof v.variant_attributes === 'string'
              ? JSON.parse(v.variant_attributes)
              : v.variant_attributes;
            variantAttrVals = Object.values(attrs).map(val => String(val));
          } catch {}
        }
        
        // Gộp tên sản phẩm cha + tên biến thể + giá trị thuộc tính để so sánh
        const combinedText = `${p.name} ${v.name || ''} ${variantAttrVals.join(' ')}`;
        const webTokens = normalizeTokens(combinedText);

        let bestMatch = null;
        let highestScore = 0;

        for (const erp of erpWithTokens) {
          const score = jaccardSimilarity(webTokens, erp.tokens);
          if (score > highestScore) {
            highestScore = score;
            bestMatch = erp;
          }
        }

        // Hạ điểm số tối thiểu xuống 0.20 để dễ khớp các biến thể viết lệch tên
        if (bestMatch && highestScore >= 0.20) {
          await prisma.product_variants.update({
            where: { id: v.id },
            data: { erp_item_code: bestMatch.item_code }
          });
          variantUpdates++;
          console.log(`[BIẾN THỂ] "${p.name} - ${v.name || ''}": Khớp với "${bestMatch.item_name}" -> Code: ${bestMatch.item_code} (Score: ${highestScore.toFixed(2)})`);
        }
      }
    } else {
      // 2. Đồng bộ sản phẩm đơn
      const webTokens = normalizeTokens(p.name);
      let bestMatch = null;
      let highestScore = 0;

      for (const erp of erpWithTokens) {
        const score = jaccardSimilarity(webTokens, erp.tokens);
        if (score > highestScore) {
          highestScore = score;
          bestMatch = erp;
        }
      }

      if (bestMatch && highestScore >= 0.20) {
        await prisma.products.update({
          where: { id: p.id },
          data: { erp_item_code: bestMatch.item_code }
        });
        productUpdates++;
        console.log(`[SẢN PHẨM ĐƠN] "${p.name}": Khớp với "${bestMatch.item_name}" -> Code: ${bestMatch.item_code} (Score: ${highestScore.toFixed(2)})`);
      }
    }
  }

  console.log(`\n--- KẾT QUẢ ĐỒNG BỘ ĐÃ CẢI TIẾN ---`);
  console.log(`Cập nhật thành công ${productUpdates} mã ERP cho sản phẩm đơn.`);
  console.log(`Cập nhật thành công ${variantUpdates} mã ERP cho sản phẩm biến thể.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
