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
    } catch {
      break;
    }
  }
  return itemsList;
}

async function main() {
  const erpItems = await fetchAllErpItems();
  const erpWithTokens = erpItems.map(item => ({
    item_code: item.item_code,
    item_name: item.item_name,
    tokens: normalizeTokens(item.item_name),
  }));

  // Định nghĩa cứng các sản phẩm biến thể chính trên website và các thuộc tính tương ứng
  const variableProductsConfig = [
    {
      keyword: "Bông Khoáng Rockwool Thái Lan Dạng Cuộn",
      attributes: {
        "Tỉ trọng": ["40kg/m3", "60kg/m3", "80kg/m3"],
        "Độ dày": ["50mm"]
      }
    },
    {
      keyword: "Bông khoáng cách âm cách nhiệt Rockwool",
      attributes: {
        "Tỉ trọng": ["40kg/m3", "50kg/m3", "60kg/m3", "80kg/m3", "100kg/m3", "120kg/m3"],
        "Độ dày": ["50mm"]
      }
    },
    {
      keyword: "Bông khoáng dạng tấm Rockwool 80kg/m3",
      attributes: {
        "Độ dày": ["50mm", "75mm", "100mm"]
      }
    },
    {
      keyword: "Xốp XPS Remak® — Cách Nhiệt Chống Thấm Tuyệt Hảo",
      attributes: {
        "Độ dày": ["25mm", "50mm"],
        "Tỉ trọng": ["32-35 kg/m3", "38-40 kg/m3"]
      }
    },
    {
      keyword: "Bông gốm Ceramic Fiber",
      attributes: {
        "Độ dày": ["2cm", "2.5cm", "5cm"],
        "Tỉ trọng": ["T220", "T300", "T370"]
      }
    },
    {
      keyword: "Tấm Cách Nhiệt Cát Tường",
      attributes: {
        "Độ dày": ["60mm", "80mm", "100mm"]
      }
    },
    {
      keyword: "Tấm Cách Âm Tường & Sàn Siêu Nhẹ Remak® Ultralight XPS Panel",
      attributes: {
        "Độ dày": ["15mm", "20mm", "25mm"]
      }
    },
    {
      keyword: "Xốp PE — Cách Nhiệt Cách Âm Chống Sốc Hiệu Quả",
      attributes: {
        "Độ dày": ["5mm", "10mm", "20mm", "50mm"]
      }
    },
    {
      keyword: "Gỗ Tiêu Âm Đục Lỗ",
      attributes: {
        "Độ dày": ["12mm", "15mm", "18mm"]
      }
    },
    {
      keyword: "Tấm Chống Cháy CSB",
      attributes: {
        "Độ dày": ["6mm", "9mm", "12mm"]
      }
    },
    {
      keyword: "Xốp EPS — Cách Nhiệt Cách Âm Nhẹ Đa Năng",
      attributes: {
        "Độ dày": ["25mm", "50mm", "75mm", "100mm"]
      }
    }
  ];

  console.log('--- KHỞI TẠO LẠI TOÀN BỘ BIẾN THỂ BIẾN MẤT ---');

  for (const cfg of variableProductsConfig) {
    const product = await prisma.products.findFirst({
      where: { name: { contains: cfg.keyword } },
      select: { id: true, name: true }
    });

    if (!product) {
      console.log(`⚠️ Không tìm thấy sản phẩm chứa từ khóa "${cfg.keyword}" ở local.`);
      continue;
    }

    console.log(`⚙️ Đang dựng lại biến thể cho: "${product.name}" (ID: ${product.id})`);
    
    // Kích hoạt lại hoặc tạo mới các biến thể con
    // Trước hết, ta tạm thời xóa các biến thể cũ (không có order) hoặc chuyển is_active: false của biến thể lỗi cũ
    const oldVariants = await prisma.product_variants.findMany({
      where: { product_id: product.id }
    });
    for (const ov of oldVariants) {
      try {
        await prisma.product_variants.delete({ where: { id: ov.id } });
      } catch {
        await prisma.product_variants.update({
          where: { id: ov.id },
          data: { is_active: false }
        });
      }
    }

    // Tạo tổ hợp Cartesian
    let results = [{}];
    for (const key of Object.keys(cfg.attributes)) {
      const values = cfg.attributes[key];
      const temp = [];
      for (const res of results) {
        for (const val of values) {
          temp.push({ ...res, [key]: String(val) });
        }
      }
      results = temp;
    }

    let index = 1;
    for (const combo of results) {
      const variantName = Object.entries(combo).map(([k, v]) => `${k} ${v}`).join(' - ');
      const combinedText = `${product.name} ${variantName}`;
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
      const variantSku = `SKU-P${product.id}-V${index++}-${Math.floor(Math.random() * 100)}`.substring(0, 95);

      await prisma.product_variants.create({
        data: {
          product_id: product.id,
          name: `${product.name} - ${variantName}`.substring(0, 250),
          sku: variantSku,
          erp_item_code: erpCode,
          price: 95000,
          stock_quantity: 100,
          variant_attributes: combo,
          is_active: true
        }
      });
    }

    // Cập nhật lại sản phẩm cha là sản phẩm biến thể và làm sạch cột attributes
    await prisma.products.update({
      where: { id: product.id },
      data: {
        erp_item_code: null,
        attributes: cfg.attributes
      }
    });
  }

  console.log('\n🎉 Đã dựng lại đầy đủ các biến thể và kích hoạt thành công!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
