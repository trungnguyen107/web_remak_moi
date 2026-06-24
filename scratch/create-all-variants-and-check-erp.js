const { PrismaClient } = require('../packages/database/generated-client');
const prisma = new PrismaClient();
const fetch = require('node-fetch');

const erpUrl = "https://we.remak.vn";
const apiKey = "6a739b7e1a989e3";
const apiSecret = "730114e4201dbef";

function normalizeTokens(text) {
  if (!text) return [];
  let cleaned = text.toLowerCase()
    .replace(/remak[®™]?/g, '')
    .replace(/\bvn\b/g, '')
    .replace(/\bchính hãng\b/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/-t(\d+)/gi, ' t$1')
    .replace(/\bt-(\d+)/gi, 't$1')
    .replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = cleaned.split(' ').filter(Boolean);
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

  console.log('Đang tải danh sách Item từ ERPNext (https://we.remak.vn)...');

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

      if (!res.ok) break;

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

function cartesianProduct(dict) {
  const keys = Object.keys(dict);
  if (keys.length === 0) return [];
  
  let results = [{}];
  for (const key of keys) {
    let values = dict[key];
    if (!Array.isArray(values)) {
      values = [values];
    }
    const temp = [];
    for (const res of results) {
      for (const val of values) {
        temp.push({ ...res, [key]: val });
      }
    }
    results = temp;
  }
  return results;
}

async function main() {
  const erpItems = await fetchAllErpItems();
  if (erpItems.length === 0) {
    console.error('Không lấy được dữ liệu từ ERPNext. Dừng script.');
    return;
  }

  const erpWithTokens = erpItems.map(item => ({
    item_code: item.item_code,
    item_name: item.item_name,
    tokens: normalizeTokens(item.item_name),
  }));

  console.log('\nQuét toàn bộ sản phẩm ở database local để tạo biến thể & đối khớp...');
  const products = await prisma.products.findMany();

  for (const p of products) {
    let attributesMap = null;
    
    if (p.attributes) {
      try {
        attributesMap = typeof p.attributes === 'string'
          ? JSON.parse(p.attributes)
          : p.attributes;
      } catch {}
    }

    if (attributesMap && Object.keys(attributesMap).length > 0) {
      const existingVariantsCount = await prisma.product_variants.count({
        where: { product_id: p.id }
      });

      if (existingVariantsCount === 0) {
        console.log(`⚙️ Tạo biến thể tự động cho: "${p.name}" (ID: ${p.id})`);
        
        const combinations = cartesianProduct(attributesMap);
        let index = 1;
        for (const combo of combinations) {
          // ÉP TẤT CẢ GIÁ TRỊ THUỘC TÍNH VỀ DẠNG CHUỖI (STRING) TRƯỚC KHI LƯU VÀO DB
          const stringifiedCombo = {};
          for (const [k, v] of Object.entries(combo)) {
            stringifiedCombo[k] = String(v);
          }

          const variantName = Object.entries(stringifiedCombo).map(([k, v]) => `${k} ${v}`).join(' - ');
          const combinedText = `${p.name} ${variantName}`;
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

          const erpCode = (bestMatch && highestScore >= 0.20) ? bestMatch.item_code : null;
          
          const variantSku = `SKU-P${p.id}-V${index++}-${Math.floor(Math.random() * 100)}`.substring(0, 95);
          const fullVariantName = `${p.name} - ${variantName}`.substring(0, 250);

          await prisma.product_variants.create({
            data: {
              product_id: p.id,
              name: fullVariantName,
              sku: variantSku,
              erp_item_code: erpCode,
              price: p.price,
              stock_quantity: 100,
              variant_attributes: stringifiedCombo,
              is_active: true
            }
          });
        }

        await prisma.products.update({
          where: { id: p.id },
          data: { erp_item_code: null }
        });
      }
    }
  }

  // Khớp lại toàn bộ biến thể con
  console.log('\nĐang đối khớp lại cho tất cả biến thể...');
  const allVariants = await prisma.product_variants.findMany({
    include: { products: true }
  });

  for (const v of allVariants) {
    let variantAttrVals = [];
    if (v.variant_attributes) {
      try {
        const attrs = typeof v.variant_attributes === 'string'
          ? JSON.parse(v.variant_attributes)
          : v.variant_attributes;
        variantAttrVals = Object.values(attrs).map(val => String(val));
      } catch {}
    }
    const combinedText = `${v.products.name} ${v.name || ''} ${variantAttrVals.join(' ')}`;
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

    if (bestMatch && highestScore >= 0.20) {
      await prisma.product_variants.update({
        where: { id: v.id },
        data: { erp_item_code: bestMatch.item_code }
      });
    }
  }

  // Khớp lại sản phẩm đơn
  const allProducts = await prisma.products.findMany({
    include: { product_variants: true }
  });

  for (const p of allProducts) {
    if (p.product_variants.length === 0) {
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
      }
    }
  }

  // Reset/Sửa lại các thuộc tính biến thể hiện có trong database thành kiểu String
  console.log('\nChuẩn hóa kiểu dữ liệu thuộc tính biến thể hiện có thành String...');
  for (const v of allVariants) {
    if (v.variant_attributes) {
      let attrs = {};
      try {
        attrs = typeof v.variant_attributes === 'string'
          ? JSON.parse(v.variant_attributes)
          : v.variant_attributes;
      } catch {}
      
      let changed = false;
      const cleanAttrs = {};
      for (const [k, val] of Object.entries(attrs)) {
        if (typeof val !== 'string') {
          cleanAttrs[k] = String(val);
          changed = true;
        } else {
          cleanAttrs[k] = val;
        }
      }
      
      if (changed) {
        await prisma.product_variants.update({
          where: { id: v.id },
          data: { variant_attributes: cleanAttrs }
        });
      }
    }
  }

  console.log('\n========================================================================');
  console.log('DANH SÁCH THỰC TẾ ĐỒNG BỘ: SẢN PHẨM & BIẾN THỂ ĐỐI SOÁT VỚI ERPNEXT');
  console.log('========================================================================\n');

  const finalProducts = await prisma.products.findMany({
    include: { product_variants: true },
    orderBy: { name: 'asc' }
  });

  let totalReady = 0;
  let totalNotReady = 0;

  for (const p of finalProducts) {
    if (p.product_variants.length > 0) {
      console.log(`📦 [Biến thể] ${p.name}`);
      for (const v of p.product_variants) {
        if (v.erp_item_code) {
          console.log(`   ├─ Biến thể: "${v.name.replace(p.name + ' - ', '')}" -> Code ERP: ${v.erp_item_code} (SẴN SÀNG ✅)`);
          totalReady++;
        } else {
          console.log(`   ├─ Biến thể: "${v.name.replace(p.name + ' - ', '')}" -> (CHƯA MATCH ERP ❌)`);
          totalNotReady++;
        }
      }
    } else {
      if (p.erp_item_code) {
        console.log(`📄 [Sản phẩm đơn] ${p.name} -> Code ERP: ${p.erp_item_code} (SẴN SÀNG ✅)`);
        totalReady++;
      } else {
        console.log(`📄 [Sản phẩm đơn] ${p.name} -> (CHƯA MATCH ERP ❌)`);
        totalNotReady++;
      }
    }
  }

  console.log('\n================ TỔNG HỢP THỐNG KÊ ================');
  console.log(`- Tổng số sản phẩm/biến thể đã map ERP (Sẵn sàng tạo BG): ${totalReady}`);
  console.log(`- Tổng số sản phẩm/biến thể chưa map ERP: ${totalNotReady}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
