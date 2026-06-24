// Script seed sản phẩm từ mutgai.com
// Chạy: npx ts-node apps/web/app/admin/(dashboard)/products/seed-mutgai.ts

const API_BASE = 'http://localhost:4000/api';

// Lấy token admin (hard-coded cho seed script)
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

interface ProductSeed {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  categoryName: string; // tên danh mục để map
  price: number;
  sku: string;
  attributes?: string; // JSON string
}

const products: ProductSeed[] = [
  // ── Bông Cách Âm, Cách Nhiệt ──
  {
    name: "Bông đá Remak® Stonewool",
    slug: "bong-da-remak-stonewool",
    description: "Bông đá Remak® Stonewool – Vật liệu cách âm cách nhiệt giá tốt cho công trình bền vững. Sản phẩm được sản xuất từ đá bazan, chịu nhiệt tới 750°C.",
    shortDescription: "Vật liệu cách âm cách nhiệt giá tốt cho công trình bền vững",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-STW-001",
    attributes: JSON.stringify([
      { name: "Tỉ trọng", values: ["40kg/m³", "50kg/m³", "60kg/m³", "80kg/m³", "100kg/m³", "120kg/m³"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["25", "30", "40", "50", "75", "100"], usedForVariations: true },
      { name: "Thương hiệu", values: ["Remak"], usedForVariations: false }
    ])
  },
  {
    name: "Bông khoáng dạng ống Remak Rockwool",
    slug: "bong-khoang-dang-ong-remak-rockwool",
    description: "Bông khoáng dạng ống chất lượng cao Remak Rockwool, bảo ôn đường ống điều hòa, ống nước nóng lạnh.",
    shortDescription: "Bông khoáng dạng ống bảo ôn đường ống",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-RWP-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200", "D250", "D300"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["25", "30", "50"], usedForVariations: true },
      { name: "Tỉ trọng", values: ["80kg/m³", "100kg/m³", "120kg/m³"], usedForVariations: false }
    ])
  },
  {
    name: "Bông khoáng Rockwool Thái Lan dạng kiện",
    slug: "bong-khoang-rockwool-thai-lan-dang-kien",
    description: "Bông khoáng rockwool Thái Lan dạng kiện – giải pháp cách âm, cách nhiệt số 1. Nhập khẩu chính hãng từ Thái Lan.",
    shortDescription: "Bông khoáng Rockwool nhập khẩu Thái Lan",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-RWTL-001",
    attributes: JSON.stringify([
      { name: "Tỉ trọng", values: ["40kg/m³", "60kg/m³", "80kg/m³", "100kg/m³", "120kg/m³"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["25", "50", "75", "100"], usedForVariations: true },
      { name: "Thương hiệu", values: ["Rockwool"], usedForVariations: false }
    ])
  },
  {
    name: "Bông thủy tinh Remak Glasswool",
    slug: "bong-thuy-tinh-remak-glasswool",
    description: "Bông thủy tinh Remak Glasswool- giải pháp chống cháy lý tưởng. Đạt chuẩn Class A về chống cháy.",
    shortDescription: "Bông thủy tinh chống cháy Class A",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-GW-001",
    attributes: JSON.stringify([
      { name: "Tỉ trọng", values: ["10kg/m³", "16kg/m³", "24kg/m³", "32kg/m³"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["25", "50", "75", "100"], usedForVariations: true },
      { name: "Hình dạng", values: ["Cuộn", "Cuộn 50m²", "Cuộn 100m²", "Tấm"], usedForVariations: true },
      { name: "Thương hiệu", values: ["Remak"], usedForVariations: false }
    ])
  },
  {
    name: "Bông thủy tinh dạng ống Remak",
    slug: "bong-thuy-tinh-dang-ong-remak",
    description: "Bông thủy tinh dạng ống Remak - vật liệu bảo ôn đường ống điều hòa, nước nóng lạnh chuyên nghiệp.",
    shortDescription: "Bông thủy tinh dạng ống bảo ôn",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-GWP-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["25", "50"], usedForVariations: true }
    ])
  },
  {
    name: "Bông tiêu âm Ecowhite",
    slug: "bong-tieu-am-ecowhite",
    description: "Bông tiêu âm ecowhite - giải pháp cách âm phòng sạch. Màu trắng tinh khiết, không gây bụi.",
    shortDescription: "Bông tiêu âm phòng sạch Ecowhite",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-ECO-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["25", "50"], usedForVariations: true },
      { name: "Tỉ trọng", values: ["24kg/m³", "32kg/m³"], usedForVariations: true },
      { name: "Loại", values: ["Eco"], usedForVariations: false }
    ])
  },
  {
    name: "Kiện bông khoáng Remak Rockwool",
    slug: "kien-bong-khoang-remak-rockwool",
    description: "Kiện bông khoáng Remak rockwool cách nhiệt, tiết kiệm, thân thiện. Sản phẩm nội địa chất lượng cao.",
    shortDescription: "Kiện bông khoáng Remak cách nhiệt",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-RWK-001",
    attributes: JSON.stringify([
      { name: "Tỉ trọng", values: ["40kg/m³", "60kg/m³", "80kg/m³", "100kg/m³", "120kg/m³"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["25", "50", "75", "100"], usedForVariations: true },
      { name: "Thương hiệu", values: ["Remak"], usedForVariations: false }
    ])
  },
  {
    name: "Tấm bông thủy tinh Remak",
    slug: "tam-bong-thuy-tinh-remak",
    description: "Tấm bông thủy tinh Remak chống cháy tuyệt hảo. Đạt tiêu chuẩn PCCC nghiêm ngặt nhất.",
    shortDescription: "Tấm bông thủy tinh chống cháy Remak",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-GWT-001",
    attributes: JSON.stringify([
      { name: "Tỉ trọng", values: ["24kg/m³", "32kg/m³", "40kg/m³"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["25", "50", "75", "100"], usedForVariations: true },
      { name: "Hình dạng", values: ["Tấm"], usedForVariations: false }
    ])
  },

  // ── Tiêu Âm, Tán Âm ──
  {
    name: "Gỗ tán âm",
    slug: "go-tan-am",
    description: "Gỗ tán âm - giải pháp khuếch tán sóng âm kết hợp trang trí thẩm mỹ. Sử dụng gỗ tự nhiên và phủ Veneer cao cấp.",
    shortDescription: "Gỗ tán âm khuếch tán sóng âm thẩm mỹ",
    categoryName: "Tiêu Âm, Tán Âm",
    price: 0,
    sku: "RMK-GTA-001",
    attributes: JSON.stringify([
      { name: "Chất liệu", values: ["Gỗ tự nhiên", "Phủ Melamine", "Phủ Veneer"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["300x300", "600x1200", "600x900"], usedForVariations: true }
    ])
  },
  {
    name: "Mút phẳng tiêu âm",
    slug: "mut-phang-tieu-am",
    description: "Mút phẳng tiêu âm - công nghệ tiêu tán âm thanh tiên tiến. Dùng cho phòng thu, phòng karaoke.",
    shortDescription: "Mút phẳng tiêu âm phòng thu, karaoke",
    categoryName: "Tiêu Âm, Tán Âm",
    price: 0,
    sku: "RMK-MTA-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["20", "30", "50"], usedForVariations: true },
      { name: "Tỉ trọng", values: ["28kg/m³", "32kg/m³"], usedForVariations: false }
    ])
  },
  {
    name: "Mút trứng cao su lưu hóa",
    slug: "mut-trung-cao-su-luu-hoa",
    description: "Mút trứng cao su lưu hóa - vật liệu tiêu âm hấp thụ âm thanh hiệu quả. Bề mặt dạng trứng tăng diện tích tiếp xúc.",
    shortDescription: "Mút trứng tiêu âm cao su lưu hóa",
    categoryName: "Tiêu Âm, Tán Âm",
    price: 0,
    sku: "RMK-MTR-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["30", "50", "75"], usedForVariations: true },
      { name: "Loại", values: ["Tiêu chuẩn", "Chống cháy"], usedForVariations: true }
    ])
  },
  {
    name: "Tấm tiêu âm trang trí nghệ thuật",
    slug: "tam-tieu-am-trang-tri-nghe-thuat",
    description: "Tấm tiêu âm trang trí nghệ thuật Remak - kết hợp chức năng tiêu âm với thiết kế thẩm mỹ độc đáo. Đa dạng họa tiết hình học và thiên nhiên.",
    shortDescription: "Tấm tiêu âm trang trí họa tiết nghệ thuật",
    categoryName: "Tiêu Âm, Tán Âm",
    price: 0,
    sku: "RMK-TATT-001",
    attributes: JSON.stringify([
      { name: "Loại", values: ["Circle", "Hexagon", "Square", "Triangle", "Rhombus", "Rhomboid left", "Rhomboid right", "Banana leaf", "Monstera", "Royal fern", "Seicento", "Trecento"], usedForVariations: true },
      { name: "Chất liệu", values: ["Phủ Melamine", "Phủ Veneer", "Sơn Inchem", "Sơn thường"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["300x300", "600x600", "600x1200", "600x900"], usedForVariations: false }
    ])
  },
  {
    name: "Tấm tiêu âm RAP Panel",
    slug: "tam-tieu-am-rap-panel",
    description: "Tấm tiêu âm RAP Panel Remak - giải pháp cách âm chuyên nghiệp với các mẫu thiết kế đa dạng. Phù hợp văn phòng, phòng họp, studio.",
    shortDescription: "Tấm tiêu âm RAP Panel chuyên nghiệp",
    categoryName: "Tiêu Âm, Tán Âm",
    price: 0,
    sku: "RMK-RAP-001",
    attributes: JSON.stringify([
      { name: "Loại", values: ["RAP0612", "RAP0812", "RAP2412"], usedForVariations: true },
      { name: "Chất liệu", values: ["Phủ Melamine", "Phủ Veneer", "Sơn Inchem"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["600x1200", "800x1200", "2400x1200"], usedForVariations: false }
    ])
  },
  {
    name: "Trần nan nhôm cách âm",
    slug: "tran-nan-nhom-cach-am",
    description: "Trần nan nhôm cách âm Remak - giải pháp trần thả hiện đại tích hợp khả năng tiêu âm. Thanh nan nhôm dạng hở, thẩm mỹ cao.",
    shortDescription: "Trần nan nhôm hiện đại tích hợp tiêu âm",
    categoryName: "Tiêu Âm, Tán Âm",
    price: 0,
    sku: "RMK-TNN-001",
    attributes: JSON.stringify([
      { name: "Chiều cao nan (mm)", values: ["50", "80", "100"], usedForVariations: true },
      { name: "Chiều rộng nan (mm)", values: ["15", "18", "25"], usedForVariations: true },
      { name: "Loại", values: ["Có phụ kiện", "Không phụ kiện"], usedForVariations: true }
    ])
  },

  // ── Vật Liệu Chống Cháy ──
  {
    name: "Bìa amiăng chịu nhiệt",
    slug: "bia-amiang-chiu-nhiet",
    description: "Bìa amiăng chịu nhiệt - gioăng cách nhiệt, kháng hóa chất. Chịu được nhiệt độ lên đến 500°C.",
    shortDescription: "Bìa amiăng gioăng cách nhiệt kháng hóa chất",
    categoryName: "VL Chống Cháy",
    price: 0,
    sku: "RMK-BAM-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["1", "1.5", "2", "3", "5"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["500x500", "600x1200"], usedForVariations: false }
    ])
  },
  {
    name: "Vải thủy tinh",
    slug: "vai-thuy-tinh",
    description: "Vải thủy tinh - cách nhiệt, chống cháy và bảo hộ đặc biệt. Chống cháy lên đến 550°C.",
    shortDescription: "Vải thủy tinh cách nhiệt chống cháy",
    categoryName: "VL Chống Cháy",
    price: 0,
    sku: "RMK-VTT-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["0.1", "0.5", "1", "1.5", "2", "3"], usedForVariations: true },
      { name: "Hình dạng", values: ["Cuộn", "Tấm"], usedForVariations: true }
    ])
  },
  {
    name: "Bông gốm Ceramic Fiber",
    slug: "bong-gom-ceramic-fiber",
    description: "Bông gốm Ceramic Fiber - vật liệu chống cháy an toàn. Chịu nhiệt lên đến 1050°C cho lò nung công nghiệp.",
    shortDescription: "Bông gốm chống cháy chịu nhiệt cao",
    categoryName: "VL Chống Cháy",
    price: 0,
    sku: "RMK-CER-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["13", "25", "50"], usedForVariations: true },
      { name: "Tỉ trọng", values: ["96kg/m³", "128kg/m³"], usedForVariations: true },
      { name: "Loại", values: ["Chịu 650ºC", "Chịu 1050ºC"], usedForVariations: true }
    ])
  },
  {
    name: "Lưới thủy tinh",
    slug: "luoi-thuy-tinh",
    description: "Lưới thủy tinh - vật liệu gia cường chống thấm, chống nứt. Sử dụng trong xây dựng và thi công chống thấm.",
    shortDescription: "Lưới thủy tinh chống thấm chống nứt",
    categoryName: "VL Chống Cháy",
    price: 0,
    sku: "RMK-LTT-001",
    attributes: JSON.stringify([
      { name: "Chiều rộng (mm)", values: ["1", "2", "3"], usedForVariations: false },
      { name: "Đường kính thép", values: ["0.92mm", "1mm", "1.2mm", "1.5mm"], usedForVariations: true }
    ])
  },
  {
    name: "Tấm chống cháy Silica Aerogel",
    slug: "tam-chong-chay-silica-aerogel",
    description: "Tấm chống cháy Silica Aerogel - vật liệu cách nhiệt siêu mỏng thế hệ mới. Hệ số dẫn nhiệt thấp nhất hiện nay, chịu nhiệt đến 650°C.",
    shortDescription: "Tấm Aerogel cách nhiệt siêu mỏng chịu nhiệt",
    categoryName: "VL Chống Cháy",
    price: 0,
    sku: "RMK-AGL-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["5", "6", "8", "10", "15"], usedForVariations: true },
      { name: "Loại", values: ["Không chống cháy", "Chống cháy"], usedForVariations: true },
      { name: "Hình dạng", values: ["Tấm", "Cuộn"], usedForVariations: true }
    ])
  },

  // ── Cơ điện lạnh, bảo ôn, ống gió ──
  {
    name: "Ống bảo ôn Remak",
    slug: "ong-bao-on-remak",
    description: "Ống bảo ôn Remak - giải pháp cách nhiệt hệ thống lạnh. Chống ngưng tụ, tiết kiệm năng lượng.",
    shortDescription: "Ống bảo ôn cách nhiệt hệ thống lạnh",
    categoryName: "Cơ điện lạnh, bảo ôn, ống gió",
    price: 0,
    sku: "RMK-OBO-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200", "D250", "D300", "D350", "D400"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["13", "25", "30", "40", "50"], usedForVariations: true }
    ])
  },
  {
    name: "Ống gió mềm bảo ôn bông polyester",
    slug: "ong-gio-mem-bao-on-bong-polyester",
    description: "Ống gió mềm bảo ôn bông polyester - cách nhiệt hệ thống HVAC. Dễ lắp đặt, chống mốc.",
    shortDescription: "Ống gió mềm bảo ôn polyester HVAC",
    categoryName: "Cơ điện lạnh, bảo ôn, ống gió",
    price: 0,
    sku: "RMK-OGP-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200", "D250", "D300", "D350", "D400"], usedForVariations: true }
    ])
  },
  {
    name: "Ống gió mềm 2 lớp",
    slug: "ong-gio-mem-2-lop",
    description: "Ống gió mềm 2 lớp - giải pháp lý tưởng cho hệ thống HVAC. Bền, nhẹ và linh hoạt.",
    shortDescription: "Ống gió mềm 2 lớp hệ thống HVAC",
    categoryName: "Cơ điện lạnh, bảo ôn, ống gió",
    price: 0,
    sku: "RMK-OG2-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200", "D250", "D300", "D350", "D400"], usedForVariations: true }
    ])
  },
  {
    name: "Ống gió mềm bảo ôn bông thủy tinh",
    slug: "ong-gio-mem-bao-on-bong-thuy-tinh",
    description: "Ống gió mềm bảo ôn bông thủy tinh - cách âm, cách nhiệt HVAC. Hiệu suất cách nhiệt cao.",
    shortDescription: "Ống gió mềm bảo ôn bông thủy tinh HVAC",
    categoryName: "Cơ điện lạnh, bảo ôn, ống gió",
    price: 0,
    sku: "RMK-OGTT-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200", "D250", "D300", "D350", "D400"], usedForVariations: true }
    ])
  },
  {
    name: "Ống gió mềm 1 lớp",
    slug: "ong-gio-mem-1-lop",
    description: "Ống gió mềm 1 lớp - bền, nhẹ và linh hoạt. Phù hợp hệ thống thông gió cơ bản.",
    shortDescription: "Ống gió mềm 1 lớp thông gió",
    categoryName: "Cơ điện lạnh, bảo ôn, ống gió",
    price: 0,
    sku: "RMK-OG1-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200", "D250", "D300", "D350", "D400"], usedForVariations: true }
    ])
  },
  {
    name: "Ống nhôm nhún",
    slug: "ong-nhom-nhun",
    description: "Ống nhôm nhún - ống thông gió mềm chất lượng cao. Bán cứng, bền chắc và linh hoạt.",
    shortDescription: "Ống nhôm nhún thông gió bán cứng",
    categoryName: "Cơ điện lạnh, bảo ôn, ống gió",
    price: 0,
    sku: "RMK-ONN-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D80", "D100", "D125", "D150", "D200", "D250", "D300", "D350", "D400", "D450", "D500"], usedForVariations: true }
    ])
  },
  {
    name: "Ống nhựa xoắn hút bụi, hút khói",
    slug: "ong-nhua-xoan-hut-bui-hut-khoi",
    description: "Ống nhựa xoắn hút bụi hút khói - ứng dụng hút bụi công nghiệp, hút khói hàn. Chịu nhiệt, chịu lực hút tốt.",
    shortDescription: "Ống nhựa xoắn hút bụi công nghiệp",
    categoryName: "Cơ điện lạnh, bảo ôn, ống gió",
    price: 0,
    sku: "RMK-ONX-001",
    attributes: JSON.stringify([
      { name: "Chiều rộng (mm)", values: ["D100", "D125", "D150", "D160", "D200", "D220", "D250", "D270", "D300", "D350", "D400"], usedForVariations: true }
    ])
  },
  {
    name: "Phụ kiện ống gió mềm",
    slug: "phu-kien-ong-gio-mem",
    description: "Phụ kiện ống gió mềm Remak - đầu nối, kẹp cố định đồng bộ với ống gió mềm. Lắp đặt nhanh, kín khít.",
    shortDescription: "Phụ kiện đầu nối ống gió mềm",
    categoryName: "Cơ điện lạnh, bảo ôn, ống gió",
    price: 0,
    sku: "RMK-PKGG-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200", "D250", "D300", "D350", "D400"], usedForVariations: true },
      { name: "Loại", values: ["Có hộp", "Không hộp"], usedForVariations: true }
    ])
  },

  // ── Vật tư phụ ──
  {
    name: "Băng dính bạc",
    slug: "bang-dinh-bac",
    description: "Băng dính bạc - phụ kiện cách nhiệt, bảo ôn tiên tiến. Chịu nhiệt, dính tốt trên mọi bề mặt.",
    shortDescription: "Băng dính bạc phụ kiện bảo ôn",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-BDB-001",
    attributes: JSON.stringify([
      { name: "Chiều rộng (mm)", values: ["50"], usedForVariations: false },
      { name: "Loại", values: ["1 mặt bạc", "Không bạc", "Pe 1 mặt bạc", "Pe 2 mặt bạc"], usedForVariations: true }
    ])
  },
  {
    name: "Đinh nhựa bảo ôn",
    slug: "dinh-nhua-bao-on",
    description: "Đinh nhựa bảo ôn - phụ kiện cách nhiệt, bảo ôn hoàn hảo. Dễ lắp đặt, chống ăn mòn.",
    shortDescription: "Đinh nhựa phụ kiện bảo ôn",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-DNB-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["35", "40", "45", "50", "55", "60", "65", "75", "80", "87", "100"], usedForVariations: true }
    ])
  },
  {
    name: "Đinh ghim bông",
    slug: "dinh-ghim-bong",
    description: "Đinh ghim bông - phụ kiện cách âm, cách nhiệt, bảo ôn. Giữ chặt bông khoáng trên tường và trần.",
    shortDescription: "Đinh ghim bông cách âm bảo ôn",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-DGB-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["35", "40", "50", "62", "70", "75", "80", "100", "150"], usedForVariations: true }
    ])
  },
  {
    name: "Keo dán xốp",
    slug: "keo-dan-xop",
    description: "Keo dán xốp - vật tư phụ cách âm, cách nhiệt, bảo ôn. Dán chặt xốp và mút trên mọi bề mặt.",
    shortDescription: "Keo dán xốp vật tư phụ cách âm",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-KDX-001",
    attributes: JSON.stringify([
      { name: "Thể tích, Cân nặng", values: ["300ml", "600ml", "1kg", "3 lít"], usedForVariations: true }
    ])
  },
  {
    name: "Keo bọt",
    slug: "keo-bot",
    description: "Keo bọt - giải pháp tạo vách ngăn hoặc lấp đầy lỗ hổng. Nở phồng lấp đầy khe hở cách âm.",
    shortDescription: "Keo bọt lấp đầy khe hở cách âm",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-KB-001",
    attributes: JSON.stringify([
      { name: "Thể tích, Cân nặng", values: ["600ml", "600g", "1kg"], usedForVariations: true }
    ])
  },
  {
    name: "Sơn cách âm Remak",
    slug: "son-cach-am-remak",
    description: "Sơn cách âm Remak - giải pháp cách âm dạng sơn tiên tiến. Thi công dễ dàng trên tường, sàn, trần. Giảm tiếng ồn hiệu quả.",
    shortDescription: "Sơn cách âm dạng phủ dễ thi công",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-SCA-001",
    attributes: JSON.stringify([
      { name: "Chất liệu", values: ["Sơn Inchem", "Sơn thường"], usedForVariations: true },
      { name: "Thể tích, Cân nặng", values: ["600g", "1kg", "13kg", "15kg", "16kg"], usedForVariations: true }
    ])
  },
  {
    name: "Đai xiết ống gió",
    slug: "dai-xiet-ong-gio",
    description: "Đai xiết ống gió - phụ kiện thiết yếu của ống gió bảo ôn. Giữ chặt ống gió tại các mối nối.",
    shortDescription: "Đai xiết phụ kiện ống gió bảo ôn",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-DXO-001",
    attributes: JSON.stringify([
      { name: "Đường kính", values: ["D100", "D125", "D150", "D200", "D250", "D300", "D350", "D400"], usedForVariations: true }
    ])
  },
  {
    name: "Lò xo giảm chấn",
    slug: "lo-xo-giam-chan",
    description: "Lò xo giảm chấn - giải pháp cách âm sàn lý tưởng. Giảm rung, chống ồn sàn hiệu quả.",
    shortDescription: "Lò xo giảm chấn cách âm sàn",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-LXGC-001",
    attributes: JSON.stringify([
      { name: "Lực căng", values: ["150kg", "200kg", "300kg", "450kg"], usedForVariations: true }
    ])
  },
  {
    name: "Khung xương trần nổi",
    slug: "khung-xuong-tran-noi",
    description: "Khung xương trần nổi Remak - hệ khung đỡ trần thả chuyên dụng. Tương thích với tấm tiêu âm và tấm thạch cao.",
    shortDescription: "Khung xương trần nổi chuyên dụng",
    categoryName: "Vật Tư Phụ",
    price: 0,
    sku: "RMK-KXT-001",
    attributes: JSON.stringify([
      { name: "Loại", values: ["Khung xương"], usedForVariations: false },
      { name: "Khu vực", values: ["Hà Nội", "TP. HCM", "Đà Nẵng", "TP. HCM & Đà Nẵng"], usedForVariations: true }
    ])
  },

  // ── Xốp Cách Âm ──
  {
    name: "Xốp EPS",
    slug: "xop-eps",
    description: "Xốp EPS - vật liệu cách nhiệt, cách âm nhẹ và đa năng. Giá rẻ, thi công nhanh.",
    shortDescription: "Xốp EPS cách nhiệt cách âm đa năng",
    categoryName: "Xốp Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-EPS-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["10", "15", "20", "25", "30", "50"], usedForVariations: true },
      { name: "Tỉ trọng", values: ["10kg/m³", "15kg/m³", "20kg/m³", "25kg/m³"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["500x500", "600x1200", "800x1200", "2400x1200"], usedForVariations: false }
    ])
  },
  {
    name: "Xốp XPS cách nhiệt khổ lớn",
    slug: "xop-xps-cach-nhiet-kho-lon",
    description: "Xốp XPS cách nhiệt khổ lớn Remak - tấm xốp kín khí hiệu suất cao. Độ bền nén vượt trội, không thấm nước.",
    shortDescription: "Xốp XPS khổ lớn cách nhiệt hiệu suất cao",
    categoryName: "Xốp Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-XPS-LG-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["20", "25", "30", "40", "50", "60", "70", "80", "100"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["400x1200", "600x1200", "800x1200", "2400x1200"], usedForVariations: true },
      { name: "Tỉ trọng", values: ["28kg/m³", "30kg/m³", "35kg/m³", "38kg/m³"], usedForVariations: false }
    ])
  },
  {
    name: "Xốp PE Foam",
    slug: "xop-pe-foam",
    description: "Xốp PE Foam cách âm cách nhiệt - vật liệu lót sàn, lót tường mỏng nhẹ. Chống thấm, chống rung.",
    shortDescription: "Xốp PE Foam lót sàn mỏng nhẹ",
    categoryName: "Xốp Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-PE-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["1", "1.5", "2", "2.7", "2.8", "3", "4", "5", "6", "8", "9", "10"], usedForVariations: true },
      { name: "Hình dạng", values: ["Cuộn", "Tấm"], usedForVariations: true },
      { name: "Loại", values: ["1 mặt bạc", "Không bạc", "Pe 1 mặt bạc", "Pe 2 mặt bạc"], usedForVariations: true }
    ])
  },
  {
    name: "Xốp cao su NBR cách nhiệt",
    slug: "xop-cao-su-nbr-cach-nhiet",
    description: "Xốp cao su NBR cách nhiệt chống ngưng tụ - vật liệu bảo ôn đường ống điều hòa dạng tấm và cuộn.",
    shortDescription: "Xốp cao su NBR bảo ôn chống ngưng tụ",
    categoryName: "Xốp Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-NBR-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["6", "9", "13", "19", "25", "30", "40", "50"], usedForVariations: true },
      { name: "Hình dạng", values: ["Cuộn", "Tấm"], usedForVariations: true },
      { name: "Tỉ trọng", values: ["K15", "K20", "K25", "K30", "K35", "T16D25", "T24D25", "T32D25"], usedForVariations: false }
    ])
  },

  // ── Tấm Panel ──
  {
    name: "Tấm cách âm tường siêu nhẹ Remak Ultralight XPS Panel",
    slug: "tam-cach-am-tuong-sieu-nhe-remak-ultralight-xps-panel",
    description: "Tấm cách âm tường và sàn siêu nhẹ Remak Ultralight XPS Panel. Cách âm, cách nhiệt vượt trội.",
    shortDescription: "Tấm cách âm siêu nhẹ XPS Panel",
    categoryName: "Tấm Panel",
    price: 0,
    sku: "RMK-XPS-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["20", "30", "50"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["600x1200", "800x1200", "2400x1200"], usedForVariations: false }
    ])
  },
  {
    name: "Tấm tường cản âm Remak SoundOFF Barrier",
    slug: "tam-tuong-can-am-remak-soundoff-barrier",
    description: "Tấm tường cản âm Remak SoundOFF Barrier - bền, đẹp, thân thiện. Giải pháp chống ồn tối ưu.",
    shortDescription: "Tấm cản âm SoundOFF Barrier",
    categoryName: "Tấm Panel",
    price: 0,
    sku: "RMK-SOB-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["12", "15", "18"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["600x1200", "800x1200", "2400x1200"], usedForVariations: false }
    ])
  },
  {
    name: "Tấm panel gỗ cách âm",
    slug: "tam-panel-go-cach-am",
    description: "Tấm panel gỗ cách âm - bền, nhẹ và tính thẩm mỹ cao. Trang trí kết hợp cách âm.",
    shortDescription: "Tấm panel gỗ cách âm thẩm mỹ",
    categoryName: "Tấm Panel",
    price: 0,
    sku: "RMK-PGC-001",
    attributes: JSON.stringify([
      { name: "Chất liệu", values: ["Gỗ tự nhiên", "Phủ Melamine", "Phủ Veneer", "Sơn Inchem", "Sơn thường"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["12", "15", "18"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["300x300", "600x900", "600x1200", "800x1200", "2400x1200"], usedForVariations: false }
    ])
  },
  {
    name: "Tấm panel Remak Mẫu",
    slug: "tam-panel-remak-mau",
    description: "Tấm panel Remak các mẫu thiết kế - đa dạng mẫu mã trang trí nội thất kết hợp cách âm. Phù hợp phòng họp, văn phòng, phòng khách.",
    shortDescription: "Tấm panel Remak đa dạng mẫu thiết kế",
    categoryName: "Tấm Panel",
    price: 0,
    sku: "RMK-PNL-M-001",
    attributes: JSON.stringify([
      { name: "Loại", values: ["Mẫu 01", "Mẫu 02", "Mẫu 03", "Mẫu 04", "Mẫu 05", "Mẫu 06", "Mẫu 07"], usedForVariations: true },
      { name: "Chất liệu", values: ["Phủ Melamine", "Phủ Veneer", "Sơn Inchem"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["600x600", "600x1200", "2400x1200"], usedForVariations: false }
    ])
  },

  // ── Cao Su ──
  {
    name: "Gioăng cao su non",
    slug: "gioang-cao-su-non",
    description: "Gioăng cao su non - cách âm, cách nhiệt hệ cửa gỗ. Chống bụi, chống ồn hiệu quả.",
    shortDescription: "Gioăng cao su non cách âm cửa gỗ",
    categoryName: "Cao Su",
    price: 0,
    sku: "RMK-GCS-001",
    attributes: JSON.stringify([
      { name: "Size", values: ["S", "M", "L"], usedForVariations: true }
    ])
  },
  {
    name: "Gioăng cửa EPDM dạng cuộn",
    slug: "gioang-cua-epdm-dang-cuon",
    description: "Gioăng cửa EPDM dạng cuộn - cách âm, chống thấm hệ cửa nhôm, cửa kính. Chịu tia UV, tuổi thọ cao.",
    shortDescription: "Gioăng cửa EPDM chống thấm cách âm",
    categoryName: "Cao Su",
    price: 0,
    sku: "RMK-EPDM-001",
    attributes: JSON.stringify([
      { name: "Chiều dài (m)", values: ["0.91", "0.96", "1.06", "1.21"], usedForVariations: true },
      { name: "Phân loại", values: ["6P", "8P", "1430"], usedForVariations: true },
      { name: "Loại", values: ["Có phụ kiện", "Không phụ kiện"], usedForVariations: false }
    ])
  },
  {
    name: "Tấm đệm cao su chống rung",
    slug: "tam-dem-cao-su-chong-rung",
    description: "Tấm đệm cao su chống rung - giảm chấn máy móc thiết bị. Chịu tải trọng lớn, tuổi thọ cao.",
    shortDescription: "Tấm đệm cao su giảm chấn máy móc",
    categoryName: "Cao Su",
    price: 0,
    sku: "RMK-DCR-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["5", "8", "10", "12", "15", "20", "25"], usedForVariations: true },
      { name: "Loại", values: ["Đệm cao su", "Tiêu chuẩn"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["300x300", "500x500", "600x1200"], usedForVariations: false }
    ])
  },

  // ── Sản phẩm đặc biệt ──
  {
    name: "Cabin cách âm CutePod",
    slug: "cabin-cach-am-cutepod",
    description: "Cabin cách âm CutePod - giải pháp âm thanh tiên tiến. Phòng họp di động, phòng thu mini.",
    shortDescription: "Cabin cách âm di động CutePod",
    categoryName: "Cabin cách âm",
    price: 0,
    sku: "RMK-CPD-001",
    attributes: JSON.stringify([
      { name: "Size", values: ["S", "M", "L", "XL"], usedForVariations: true },
      { name: "Loại", values: ["Phổ thông", "Tiêu chuẩn"], usedForVariations: true },
      { name: "Khu vực", values: ["Hà Nội", "TP. HCM", "Đà Nẵng", "TP. HCM & Đà Nẵng"], usedForVariations: false }
    ])
  },
  {
    name: "Thảm trải sàn Velimat",
    slug: "tham-trai-san-velimat",
    description: "Thảm trải sàn Velimat - giải pháp số 1 cách âm sàn. Chống ồn bước chân, giảm va đập.",
    shortDescription: "Thảm Velimat cách âm sàn",
    categoryName: "Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-VLM-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["3", "4", "5", "8", "10"], usedForVariations: true },
      { name: "Size", values: ["0.5x1m2", "1mx2m"], usedForVariations: false }
    ])
  },
  {
    name: "Chiếu ngủ Remak",
    slug: "chieu-ngu-remak",
    description: "Giấc ngủ trưa hoàn hảo với chiếu ngủ Remak siêu tiện lợi. Êm ái, thoáng mát.",
    shortDescription: "Chiếu ngủ trưa Remak siêu tiện lợi",
    categoryName: "Sản phẩm Decor",
    price: 0,
    sku: "RMK-CN-001",
    attributes: JSON.stringify([
      { name: "Size", values: ["0.5x1m2", "1mx2m"], usedForVariations: true }
    ])
  },
  {
    name: "Tấm Rockwool cách âm cách nhiệt",
    slug: "tam-rockwool-cach-am-cach-nhiet",
    description: "Tấm Rockwool cách âm cách nhiệt nhập khẩu - hiệu suất vượt trội cho công trình thương mại và dân dụng. Đạt tiêu chuẩn quốc tế.",
    shortDescription: "Tấm Rockwool nhập khẩu cách âm cách nhiệt",
    categoryName: "Bông Cách Âm, Cách Nhiệt",
    price: 0,
    sku: "RMK-RWTAM-001",
    attributes: JSON.stringify([
      { name: "Tỉ trọng", values: ["40kg/m³", "60kg/m³", "80kg/m³", "100kg/m³", "120kg/m³", "128kg/m³"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["25", "30", "40", "50", "60", "75", "100"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["600x1200", "800x1200", "2400x1200"], usedForVariations: false },
      { name: "Thương hiệu", values: ["Rockwool"], usedForVariations: false }
    ])
  },
  {
    name: "Tấm cách nhiệt Polyisocyanurate PIR",
    slug: "tam-cach-nhiet-polyisocyanurate-pir",
    description: "Tấm cách nhiệt PIR (Polyisocyanurate) - hệ số cách nhiệt cao nhất trong nhóm tấm cứng. Chống cháy tốt, ứng dụng mái và tường.",
    shortDescription: "Tấm PIR cách nhiệt hiệu suất cao chống cháy",
    categoryName: "Tấm Panel",
    price: 0,
    sku: "RMK-PIR-001",
    attributes: JSON.stringify([
      { name: "Chiều dày (mm)", values: ["20", "25", "30", "40", "50", "60", "80", "100"], usedForVariations: true },
      { name: "Kích thước (mm)", values: ["600x1200", "800x1200", "1200x2400"], usedForVariations: false },
      { name: "Loại", values: ["Không chống cháy", "Chống cháy"], usedForVariations: true }
    ])
  },
  {
    name: "Màng cản âm nặng MLV",
    slug: "mang-can-am-nang-mlv",
    description: "Màng cản âm nặng MLV (Mass Loaded Vinyl) - vật liệu cản âm dạng tấm dẻo. Cản tiếng ồn tần số thấp hiệu quả, dễ thi công.",
    shortDescription: "Màng cản âm MLV dẻo cản tiếng ồn tần số thấp",
    categoryName: "Tấm Panel",
    price: 0,
    sku: "RMK-MLV-001",
    attributes: JSON.stringify([
      { name: "Cân nặng (kg)", values: ["0.5", "1", "2", "5", ">10"], usedForVariations: true },
      { name: "Chiều dày (mm)", values: ["1.2", "1.5", "1.8", "2", "3", "4", "5"], usedForVariations: true },
      { name: "Hình dạng", values: ["Cuộn", "Tấm"], usedForVariations: false }
    ])
  },
];

export default products;
