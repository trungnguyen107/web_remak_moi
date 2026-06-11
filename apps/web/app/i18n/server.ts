import { cookies } from 'next/headers';

type Lang = 'VN' | 'EN' | 'ZH';

const vi = {
  // Hero
  flash_sale: "Flash Sale Cuối Tuần",
  hero_title_1: "VẬT LIỆU CÁCH ÂM",
  hero_title_2: "GIẢM ĐẾN 40%",
  hero_desc: "Độc quyền ưu đãi cho khách hàng cá nhân. Đầy đủ mút xốp, bông khoáng, gỗ tiêu âm giá sỉ!",
  buy_now: "MUA NGAY",
  hot_summer: "Chống Nóng Mùa Hè",
  buy_10_get_1: "Mua 10 Tặng 1",
  acoustic_foam: "Mút Xốp Tiêu Âm",
  from_45k: "Chỉ từ 45k/tấm",
  fast_delivery: "Giao Hàng Siêu Tốc",
  free_shipping: "Miễn phí nội thành",
  authentic: "Cam Kết Chính Hãng",
  refund_200: "Hoàn tiền 200% nếu giả",
  easy_payment: "Thanh Toán Dễ Dàng",
  cod_installment: "COD / Trả góp 0%",
  support_247: "Hỗ Trợ 24/7",
  hotline: "Hotline: 1900.xxxx",

  // Product Grid
  sale_products: "Sản Phẩm Đang Sale",
  best_sellers_desc: "Bán chạy nhất từ các đối tác nhà thầu & dự án",
  view_all: "Xem tất cả",
  updating: "Đang cập nhật sản phẩm...",
  sold: "Đã bán",
  best_seller_badge: "Bán chạy",
  contact: "Liên hệ",
  discount: "Giảm",

  // Others
  spaces_title: "Giải pháp cho mọi công trình",
  spaces_desc: "Từ phòng thu cá nhân đến nhà xưởng công nghiệp khổng lồ...",
  news_eyebrow: "Tư vấn chuyên môn",
  news_title: "Kiến thức & Hướng dẫn thi công",
  news_desc: "Cập nhật báo giá, tài liệu kỹ thuật và cẩm nang lựa chọn vật liệu cách âm cách nhiệt mới nhất.",
  read_more: "Đọc tiếp",
  buy_sỉ: "Bạn cần báo giá vật liệu sỉ?",

  product_details: "Chi tiết sản phẩm",
  commitment_1: "Cam kết chất lượng chuẩn Remak®",
  commitment_2: "Hỗ trợ tư vấn kỹ thuật thi công",
  commitment_3: "Giao hàng toàn quốc nhanh chóng",
  price_contact: "Liên hệ báo giá",
  back_home: "Về trang chủ",
  add_to_quote: "Thêm giỏ hàng hoặc báo giá",
  consult_now: "Tư vấn ngay",
  products: "Sản phẩm",
  home: "Trang chủ",
  
  // New Homepage Architecture
  sol_consulting: "Tư Vấn Giải Pháp",
  sol_heading: "Khắc Phục Mọi Vấn Đề",
  sol_desc: "Khám phá các giải pháp vật liệu chuyên sâu kèm hướng dẫn thi công và dự toán chi phí.",
  sol_details: "Chi Tiết",
  feat_collection: "Bộ Sưu Tập Nổi Bật",
  feat_heading: "Tuyệt Tác Vật Liệu",
  app_diverse: "Ứng Dụng Đa Dạng",
  app_heading: "Kiến Tạo Đẳng Cấp",
  main_cat: "Danh Mục Chính",

  // New Hero Panels
  panel1_title: "Cách Âm Đỉnh Cao",
  panel1_sub: "Vật Liệu Kiến Trúc",
  panel1_desc: "Giải pháp triệt tiêu tiếng ồn hoàn hảo cho các không gian cần sự tĩnh lặng tuyệt đối như phòng thu, rạp phim, và nhà ở cao cấp.",
  panel2_title: "Tiêu Âm Thẩm Mỹ",
  panel2_sub: "Nghệ Thuật Âm Học",
  panel2_desc: "Gỗ tiêu âm đục lỗ, xẻ rãnh với vân gỗ tự nhiên sang trọng, mang lại chất lượng âm thanh hoàn mỹ và nét đẹp kiến trúc.",
  panel3_title: "Cách Nhiệt Toàn Diện",
  panel3_sub: "Bảo Vệ Công Trình",
  panel3_desc: "Bảo vệ công trình khỏi sự khắc nghiệt của thời tiết với xốp XPS, PE Foam và túi khí cách nhiệt, tiết kiệm năng lượng tối đa.",

  // Brand Philosophy
  philosophy_quote: "\"Không Gian Sống Hoàn Hảo Bắt Đầu Từ Nền Tảng Vật Liệu Vững Chắc.\"",
  philosophy_desc: "Remak® Vietnam tự hào là nhà tiên phong trong việc cung cấp các vật liệu tiêu âm, cách âm, cách nhiệt chuẩn quốc tế. Giao hàng toàn quốc.",
  phil_exp: "Năm Kinh Nghiệm",
  phil_projects: "Dự Án Thành Công",
  phil_provinces: "Tỉnh Thành"
};

const en = {
  // Hero
  flash_sale: "Weekend Flash Sale",
  hero_title_1: "ACOUSTIC MATERIALS",
  hero_title_2: "UP TO 40% OFF",
  hero_desc: "Exclusive offers for retail customers. Full range of acoustic foams, rockwool, acoustic panels at wholesale prices!",
  buy_now: "BUY NOW",
  hot_summer: "Summer Heat Insulation",
  buy_10_get_1: "Buy 10 Get 1 Free",
  acoustic_foam: "Acoustic Foam",
  from_45k: "From $2/sheet",
  fast_delivery: "Lightning Fast Delivery",
  free_shipping: "Free local shipping",
  authentic: "100% Authentic",
  refund_200: "200% refund if fake",
  easy_payment: "Easy Payment",
  cod_installment: "COD / 0% Installment",
  support_247: "24/7 Support",
  hotline: "Hotline: 1900.xxxx",

  // Product Grid
  sale_products: "Products On Sale",
  best_sellers_desc: "Best sellers from contractors & projects",
  view_all: "View all",
  updating: "Updating products...",
  sold: "Sold",
  best_seller_badge: "Best Seller",
  contact: "Contact",
  discount: "Off",

  // Others
  spaces_title: "Solutions for all projects",
  spaces_desc: "From private studios to giant industrial factories...",
  news_eyebrow: "Expert Advice",
  news_title: "Knowledge & Installation Guide",
  news_desc: "Latest price updates, technical documents, and acoustic insulation material selection guide.",
  read_more: "Read more",
  buy_sỉ: "Need a wholesale quote?",

  product_details: "Product Details",
  commitment_1: "Remak® Quality Guarantee",
  commitment_2: "Technical Installation Support",
  commitment_3: "Fast Nationwide Delivery",
  price_contact: "Contact for Price",
  back_home: "Back to Home",
  add_to_quote: "Add to Quote",
  consult_now: "Consult Now",
  products: "Products",
  home: "Home",
  
  // New Homepage Architecture
  sol_consulting: "Solution Consulting",
  sol_heading: "Solve Any Problem",
  sol_desc: "Discover specialized material solutions with installation guides and cost estimates.",
  sol_details: "Details",
  feat_collection: "Featured Collection",
  feat_heading: "Material Masterpieces",
  app_diverse: "Diverse Applications",
  app_heading: "Create Excellence",
  main_cat: "Main Category",

  // New Hero Panels
  panel1_title: "Supreme Soundproofing",
  panel1_sub: "Architectural Materials",
  panel1_desc: "Perfect noise cancellation solutions for spaces requiring absolute silence like recording studios, cinemas, and luxury homes.",
  panel2_title: "Aesthetic Acoustics",
  panel2_sub: "Art of Acoustics",
  panel2_desc: "Perforated and grooved acoustic wood with luxurious natural wood grain, providing perfect sound quality and architectural beauty.",
  panel3_title: "Comprehensive Insulation",
  panel3_sub: "Protecting Structures",
  panel3_desc: "Protect your building from harsh weather with XPS foam, PE Foam, and air bubble insulation, maximizing energy savings.",

  // Brand Philosophy
  philosophy_quote: "\"A Perfect Living Space Starts With A Solid Material Foundation.\"",
  philosophy_desc: "Remak® Vietnam is proud to be a pioneer in providing international standard acoustic, soundproofing, and thermal insulation materials. Nationwide delivery.",
  phil_exp: "Years Experience",
  phil_projects: "Successful Projects",
  phil_provinces: "Provinces & Cities"
};

const zh = {
  // Hero
  flash_sale: "周末限时抢购",
  hero_title_1: "隔音材料",
  hero_title_2: "高达40%折扣",
  hero_desc: "零售客户独家优惠。批发价提供全系列隔音海绵、岩棉、吸音板！",
  buy_now: "立即购买",
  hot_summer: "夏季隔热",
  buy_10_get_1: "买10送1",
  acoustic_foam: "吸音海绵",
  from_45k: "起价 45k/件",
  fast_delivery: "闪电发货",
  free_shipping: "同城免运费",
  authentic: "正品保证",
  refund_200: "假货退款200%",
  easy_payment: "轻松支付",
  cod_installment: "货到付款 / 0% 分期",
  support_247: "24/7 客户支持",
  hotline: "热线: 1900.xxxx",

  // Product Grid
  sale_products: "促销产品",
  best_sellers_desc: "承包商和项目最畅销产品",
  view_all: "查看全部",
  updating: "产品更新中...",
  sold: "已售",
  best_seller_badge: "畅销",
  contact: "联系",
  discount: "降价",

  // Others
  spaces_title: "适用于所有项目的解决方案",
  spaces_desc: "从私人录音室到大型工业厂房...",
  news_eyebrow: "专家建议",
  news_title: "知识与安装指南",
  news_desc: "最新价格更新、技术文档和隔音保温材料选择指南。",
  read_more: "阅读更多",
  buy_sỉ: "需要批发报价？",

  product_details: "产品详情",
  commitment_1: "Remak® 质量保证",
  commitment_2: "技术安装支持",
  commitment_3: "全国快速送货",
  price_contact: "联系报价",
  back_home: "返回首页",
  add_to_quote: "加入报价",
  consult_now: "立即咨询",
  products: "产品",
  home: "首页",
  
  // New Homepage Architecture
  sol_consulting: "解决方案咨询",
  sol_heading: "解决任何问题",
  sol_desc: "了解专业材料解决方案，包括安装指南和成本估算。",
  sol_details: "详情",
  feat_collection: "精选系列",
  feat_heading: "材料杰作",
  app_diverse: "多样化应用",
  app_heading: "创造卓越",
  main_cat: "主要类别",

  // New Hero Panels
  panel1_title: "极致隔音",
  panel1_sub: "建筑材料",
  panel1_desc: "为录音室、电影院和豪华住宅等需要绝对安静的空间提供完美的噪音消除解决方案。",
  panel2_title: "唯美吸音",
  panel2_sub: "声学艺术",
  panel2_desc: "穿孔和开槽的吸音木板，带有奢华的天然木纹，提供完美的音质和建筑美感。",
  panel3_title: "全面保温",
  panel3_sub: "保护建筑",
  panel3_desc: "使用XPS泡沫、PE泡沫和气泡保温材料保护您的建筑免受恶劣天气影响，最大化节能。",

  // Brand Philosophy
  philosophy_quote: "\"完美的居住空间始于坚实的材料基础。\"",
  philosophy_desc: "Remak® 越南自豪地成为提供符合国际标准的吸音、隔音和隔热材料的先驱。全国送货。",
  phil_exp: "年经验",
  phil_projects: "成功项目",
  phil_provinces: "省市"
};

const dictionaries = { VN: vi, EN: en, ZH: zh };

export async function getTranslation() {
  const cookieStore = await cookies();
  const locale = (cookieStore.get('NEXT_LOCALE')?.value || 'VN') as Lang;
  const dict = dictionaries[locale] || dictionaries['VN'];
  
  return (key: keyof typeof vi) => {
    return dict[key] || vi[key];
  };
}
