import { PrismaClient } from './index';

const prisma = new PrismaClient();

async function run() {
  const description = `<h2>Điểm mạnh của bông đá Remak® Stonewool</h2>
<ul>
  <li><strong>Cách âm hiệu quả:</strong> Nhờ cấu trúc sợi đan xen và mật độ cao, bông đá hấp thụ sóng âm tốt, giảm thiểu hiện tượng dội âm và truyền âm. Khi được lắp đặt ở tường, sàn hoặc trần, vật liệu giúp không gian trở nên yên tĩnh và riêng tư hơn, đặc biệt hữu ích cho quán karaoke, phòng thu âm, văn phòng hoặc nhà ở ven đường lớn.</li>
  <li><strong>Khả năng cách nhiệt vượt trội:</strong> Với hệ số dẫn nhiệt thấp, bông cách âm cách nhiệt Remak® Stonewool giúp ngăn nhiệt từ bên ngoài xâm nhập và giữ ổn định nhiệt độ trong nhà. Nhờ vậy, công trình có thể tiết kiệm đến 30% chi phí điện năng cho điều hòa và hệ thống sưởi.</li>
  <li><strong>Tính năng chống cháy an toàn:</strong> Bông chống cháy giá rẻ Remak® Stonewool đạt tiêu chuẩn chống cháy quốc tế, có khả năng chịu nhiệt cao lên đến 600°C. Vật liệu không bắt lửa, không tạo khói độc, giúp giảm rủi ro trong các tình huống khẩn cấp. Đây là ưu điểm đặc biệt quan trọng cho các công trình đông người như trường học, bệnh viện, rạp chiếu phim.</li>
  <li><strong>Độ bền dài lâu:</strong> Bông đá có khả năng chống ẩm, không mối mọt, không co ngót hay biến dạng theo thời gian. Tuổi thọ của sản phẩm có thể kéo dài hàng chục năm, duy trì hiệu quả sử dụng mà không cần thay thế thường xuyên.</li>
  <li><strong>Chi phí tối ưu:</strong> So với nhiều loại vật liệu cùng công dụng, bông sợi khoáng giá rẻ Remak® Stonewool mang đến lợi thế kinh tế rõ rệt. Chủ đầu tư có thể giảm được từ 20–30% chi phí mà vẫn đảm bảo tiêu chuẩn kỹ thuật cho công trình.</li>
  <li><strong>Thân thiện với môi trường:</strong> Được làm từ nguyên liệu tái chế và khoáng chất tự nhiên, bông đá Remak® không chứa amiăng độc hại, ít phát sinh bụi trong quá trình thi công. Đây là vật liệu góp phần xây dựng công trình xanh, thân thiện với sức khỏe con người.</li>
</ul>

<h2>Thông số kỹ thuật bông đá Remak® Stonewool</h2>
<p>Bông đá dạng tấm Remak® Stonewool tỷ trọng 80kg/m³ đáp ứng đầy đủ yêu cầu khắt khe trong thi công xây dựng hiện nay với các thông số chi tiết:</p>
<ul>
  <li>Tỷ trọng: 80kg/m³</li>
  <li>Độ dày: 50mm</li>
  <li>Kích thước: 600mm x 1200mm</li>
  <li>Quy cách: Dạng tấm (Slab)</li>
  <li>Tiêu chuẩn chống cháy: ASTM E84, EN 13501-1</li>
  <li>Cường độ nén: 30 kPa</li>
  <li>Cường độ kéo: 7.5 kPa</li>
  <li>Hệ số tiêu âm NRC: 0.80</li>
  <li>Chỉ số giảm âm Rw: 41dB</li>
</ul>

<h2>Ứng dụng thực tế của bông đá Remak® Stonewool</h2>
<p>Nhờ đặc tính đa năng, sản phẩm được ứng dụng rộng rãi trong nhiều hạng mục:</p>
<ul>
  <li>Mái tôn, mái kim loại: giảm tiếng mưa, cách nhiệt mái.</li>
  <li>Tường và vách ngăn: ngăn âm truyền qua, tạo không gian riêng tư.</li>
  <li>Trần và trần treo: giảm tiếng ồn từ tầng trên.</li>
  <li>Sàn bê tông, sàn nâng: chống ồn giữa các tầng.</li>
  <li>Hệ thống kỹ thuật: bảo vệ ống gió, máy móc khỏi rung ồn và nhiệt độ cao.</li>
</ul>
<p>Trong thực tế, nhiều công trình lớn tại Hà Nội, TP.HCM và các khu công nghiệp đã sử dụng bông đá Remak® Stonewool và ghi nhận hiệu quả rõ rệt trong việc tiết kiệm năng lượng và đảm bảo an toàn cháy nổ.</p>

<h2>Tại sao nên chọn Remak®?</h2>
<p>Remak® là thương hiệu uy tín trong sản xuất và phân phối vật liệu bông cách âm cách nhiệt tại Việt Nam. Công ty sở hữu dây chuyền công nghệ hiện đại, đảm bảo chất lượng sản phẩm ổn định và đạt chuẩn quốc tế.</p>
<p>Khi lựa chọn bông đá Remak®, khách hàng sẽ nhận được:</p>
<ul>
  <li>Giá thành cạnh tranh cùng nhiều ưu đãi.</li>
  <li>Tư vấn kỹ thuật chuyên sâu từ đội ngũ giàu kinh nghiệm.</li>
  <li>Cam kết sản phẩm chính hãng, bền vững và an toàn.</li>
  <li>Dịch vụ hậu mãi chu đáo, đồng hành cùng công trình lâu dài.</li>
</ul>`;

  const attributes = {
    "Thương hiệu": "Remak®",
    "Tỷ trọng": "80kg/m³",
    "Độ dày": "50mm",
    "Kích thước": "600mm x 1200mm",
    "Quy cách": "Dạng tấm (Slab)",
    "Tiêu chuẩn chống cháy": "ASTM E84, EN 13501-1",
    "Cường độ nén": "30 kPa",
    "Cường độ kéo": "7.5 kPa",
    "Hệ số tiêu âm NRC": "0.80",
    "Chỉ số giảm âm Rw": "41dB",
    "Xuất xứ": "Việt Nam",
    "Đơn vị tính": "Kiện"
  };

  await prisma.products.update({
    where: { slug: 'bong-khoang-dang-tam-rockwool-80kg' },
    data: {
      description,
      attributes: attributes as any,
      short_description: 'Bông khoáng tỷ trọng cao 80kg/m3, chịu nhiệt 650°C, tiêu chuẩn QCVN'
    }
  });

  console.log('Product updated successfully!');
}

run().catch(console.error).finally(() => prisma.$disconnect());
