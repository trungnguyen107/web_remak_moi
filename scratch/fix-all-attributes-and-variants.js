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
        headers: { Authorization: `token ${apiKey}:${apiSecret}`, 'Accept': 'application/json' }
      });
      if (!res.ok) break;
      const json = await res.json();
      const data = json.data || [];
      itemsList.push(...data);
      if (data.length < limit) hasMore = false;
      else start += limit;
    } catch (err) {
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

async function safeDeleteVariantsOfProduct(productId) {
  const variants = await prisma.product_variants.findMany({
    where: { product_id: productId }
  });

  for (const v of variants) {
    try {
      await prisma.product_variants.delete({
        where: { id: v.id }
      });
    } catch (e) {
      await prisma.product_variants.update({
        where: { id: v.id },
        data: { is_active: false }
      });
    }
  }
}

// Hàm chuyển đổi an toàn mọi kiểu dữ liệu thuộc tính về String, loại bỏ [object Object]
function safeStringifyValue(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object') {
    if (val.value !== undefined) return String(val.value);
    if (val.name !== undefined) return String(val.name);
    return JSON.stringify(val);
  }
  return String(val).trim();
}

async function main() {
  const erpItems = await fetchAllErpItems();
  const erpWithTokens = erpItems.map(item => ({
    item_code: item.item_code,
    item_name: item.item_name,
    tokens: normalizeTokens(item.item_name),
  }));

  console.log('\n1. Quét dọn các biến thể lỗi...');
  const errorVariants = await prisma.product_variants.findMany({
    where: {
      OR: [
        { name: { contains: '[object Object]' } },
        { name: { contains: ' - 0 ' } }
      ]
    }
  });

  console.log(`Tìm thấy ${errorVariants.length} biến thể bị lỗi định dạng.`);
  for (const ev of errorVariants) {
    try {
      await prisma.product_variants.delete({ where: { id: ev.id } });
    } catch {
      await prisma.product_variants.update({
        where: { id: ev.id },
        data: { is_active: false, name: ev.name.substring(0, 100) }
      });
    }
  }

  console.log('\n2. Quét và khôi phục biến thể cho tất cả các sản phẩm...');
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

    let isRealVariableProduct = false;
    const cleanAttributes = {};

    if (attributesMap && typeof attributesMap === 'object') {
      for (const [key, val] of Object.entries(attributesMap)) {
        let parts = [];
        
        if (Array.isArray(val)) {
          parts = val.map(v => safeStringifyValue(v));
        } else if (typeof val === 'string') {
          if (val.includes('|')) {
            parts = val.split('|').map(v => v.trim());
          } else if (val.includes(',') && !val.includes('x') && !val.includes('×')) {
            parts = val.split(',').map(v => v.trim());
          } else if (val.includes(' / ')) {
            parts = val.split(' / ').map(v => v.trim());
          } else {
            parts = [val.trim()];
          }
        } else if (val !== null && val !== undefined) {
          parts = [safeStringifyValue(val)];
        }

        // Bất kỳ thuộc tính nào có nhiều hơn 1 lựa chọn
        if (parts.length > 1) {
          isRealVariableProduct = true;
          cleanAttributes[key] = parts;
        } else if (parts.length === 1 && parts[0] !== '') {
          cleanAttributes[key] = parts[0];
        }
      }
    }

    if (isRealVariableProduct) {
      console.log(`⚙️ Khôi phục biến thể cho: "${p.name}" (ID: ${p.id})`);
      await safeDeleteVariantsOfProduct(p.id);

      const variableOnlyAttrs = {};
      for (const [k, v] of Object.entries(cleanAttributes)) {
        if (Array.isArray(v)) {
          variableOnlyAttrs[k] = v;
        }
      }

      const combinations = cartesianProduct(variableOnlyAttrs);
      let index = 1;
      
      for (const combo of combinations) {
        const stringifiedCombo = {};
        for (const [k, v] of Object.entries(combo)) {
          stringifiedCombo[k] = safeStringifyValue(v);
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

        await prisma.product_variants.create({
          data: {
            product_id: p.id,
            name: `${p.name} - ${variantName}`.substring(0, 250),
            sku: variantSku,
            erp_item_code: erpCode,
            price: p.price,
            stock_quantity: 100,
            variant_attributes: stringifiedCombo,
            is_active: true
          }
        });
      }

      // Xóa erp_item_code của sản phẩm cha
      await prisma.products.update({
        where: { id: p.id },
        data: {
          erp_item_code: null,
          attributes: cleanAttributes
        }
      });
    } else {
      // Nếu là sản phẩm đơn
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

      const erpCode = (bestMatch && highestScore >= 0.20) ? bestMatch.item_code : null;

      // Chuẩn hóa attributes của sản phẩm đơn, loại bỏ object
      const cleanSingleAttrs = {};
      if (attributesMap && typeof attributesMap === 'object') {
        for (const [k, v] of Object.entries(attributesMap)) {
          cleanSingleAttrs[k] = safeStringifyValue(v);
        }
      }

      await prisma.products.update({
        where: { id: p.id },
        data: {
          erp_item_code: erpCode,
          attributes: cleanSingleAttrs
        }
      });

      await safeDeleteVariantsOfProduct(p.id);
    }
  }

  // Khớp lại và chuẩn hóa tất cả các biến thể còn tồn tại trong DB
  console.log('\nChuẩn hóa lại tất cả biến thể hiện tại...');
  const allVariants = await prisma.product_variants.findMany({
    include: { products: true }
  });

  for (const v of allVariants) {
    if (v.variant_attributes) {
      let attrs = {};
      try {
        attrs = typeof v.variant_attributes === 'string'
          ? JSON.parse(v.variant_attributes)
          : v.variant_attributes;
      } catch {}
      
      const cleanAttrs = {};
      for (const [k, val] of Object.entries(attrs)) {
        cleanAttrs[k] = safeStringifyValue(val);
      }
      
      await prisma.product_variants.update({
        where: { id: v.id },
        data: { variant_attributes: cleanAttrs }
      });
    }
  }

  console.log('\n🎉 Hoàn thành khôi phục toàn bộ biến thể và sửa lỗi object!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
