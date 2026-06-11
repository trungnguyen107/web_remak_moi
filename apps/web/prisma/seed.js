const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { code: 'admin' },
    update: {},
    create: {
      code: 'admin',
      name: 'Quản trị viên hệ thống',
      description: 'Quyền cao nhất'
    }
  });

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@remak.vn' },
    update: {
      passwordHash: hashedPassword,
      fullName: 'System Admin',
      roleId: adminRole.id,
      isActive: true
    },
    create: {
      username: 'admin',
      email: 'admin@remak.vn',
      passwordHash: hashedPassword,
      fullName: 'System Admin',
      roleId: adminRole.id,
      isActive: true
    }
  });

  const catCachAm = await prisma.category.upsert({
    where: { slug: 'cach-am' },
    update: {},
    create: {
      name: 'Cách âm',
      slug: 'cach-am',
      description: 'Vật liệu tiêu âm, cách âm chống ồn',
      isActive: true
    }
  });

  const catCachNhiet = await prisma.category.upsert({
    where: { slug: 'cach-nhiet' },
    update: {},
    create: {
      name: 'Cách nhiệt',
      slug: 'cach-nhiet',
      description: 'Vật liệu chống nóng, cách nhiệt',
      isActive: true
    }
  });

  const catTieuAm = await prisma.category.upsert({
    where: { slug: 'tieu-am' },
    update: {},
    create: {
      name: 'Tiêu âm',
      slug: 'tieu-am',
      description: 'Vật liệu hấp thụ âm thanh, giảm vang',
      isActive: true
    }
  });

  const products = [
    {
      sku: 'RW-001',
      name: 'Bông khoáng Rockwool cách âm, cách nhiệt chống cháy',
      slug: 'bong-khoang-rockwool',
      description: 'Bông khoáng Rockwool là vật liệu cách âm, cách nhiệt cao cấp được sản xuất từ đá bazan và quặng xỉ. Với cấu trúc sợi khoáng tự nhiên, sản phẩm có khả năng cách âm vượt trội, chịu nhiệt lên đến 1000°C, không bắt lửa và có độ bền cao trong suốt thời gian sử dụng.',
      shortDescription: 'Vật liệu cách âm, cách nhiệt hiệu quả cao, chống cháy tuyệt vời.',
      categoryId: catCachNhiet.id,
      price: 150000,
      originalPrice: 180000,
      stockQuantity: 100,
      isFeatured: true,
      isActive: true,
      images_rel: {
        create: [
          { imageUrl: '/images/products/rockwool.png', displayOrder: 0, isFeatured: true, altText: 'Bông khoáng Rockwool cách âm cách nhiệt' },
          { imageUrl: '/images/products/rockwool-detail.jpg', displayOrder: 1, isFeatured: false, altText: 'Chi tiết cấu trúc bông khoáng Rockwool' },
          { imageUrl: '/images/products/rockwool-installation.jpg', displayOrder: 2, isFeatured: false, altText: 'Lắp đặt bông khoáng Rockwool trong công trình' }
        ]
      }
    },
    {
      sku: 'GW-001',
      name: 'Bông thủy tinh Glasswool dạng cuộn chống nóng mái tôn',
      slug: 'bong-thuy-tinh-glasswool',
      description: 'Bông thủy tinh Glasswool là giải pháp cách nhiệt tối ưu cho mái tôn, trần nhà và vách ngăn. Với cấu trúc sợi thủy tinh siêu mịn, sản phẩm có khả năng cách nhiệt vượt trội, hấp thụ âm thanh hiệu quả và giúp tiết kiệm điện năng đáng kể cho hệ thống điều hòa.',
      shortDescription: 'Cách nhiệt, chống nóng mái tôn hiệu quả, giảm tiếng ồn.',
      categoryId: catCachNhiet.id,
      price: 120000,
      originalPrice: 140000,
      stockQuantity: 50,
      isFeatured: true,
      isActive: true,
      images_rel: {
        create: [
          { imageUrl: '/images/products/glasswool.png', displayOrder: 0, isFeatured: true, altText: 'Bông thủy tinh Glasswool dạng cuộn' },
          { imageUrl: '/images/products/glasswool-detail.jpg', displayOrder: 1, isFeatured: false, altText: 'Chi tiết cấu trúc bông thủy tinh Glasswool' },
          { imageUrl: '/images/products/glasswool-roof.jpg', displayOrder: 2, isFeatured: false, altText: 'Lắp đặt bông thủy tinh Glasswool cho mái tôn' }
        ]
      }
    },
    {
      sku: 'EF-001',
      name: 'Mút xốp tiêu âm trứng cao cấp cho phòng thu, karaoke',
      slug: 'mut-xop-tieu-am-trung',
      description: 'Mút xốp tiêu âm dạng trứng đặc biệt được thiết kế với bề mặt hình lồi lõm độc đáo, tăng diện tích tiếp xúc với sóng âm, giúp hấp thụ âm thanh hiệu quả, giảm vang vọng và cải thiện chất lượng âm thanh trong không gian kín như phòng thu, phòng karaoke, hội trường.',
      shortDescription: 'Hút âm, giảm vang hiệu quả, cải thiện chất lượng âm thanh.',
      categoryId: catTieuAm.id,
      price: 85000,
      originalPrice: 100000,
      stockQuantity: 120,
      isFeatured: false,
      isActive: true,
      images_rel: {
        create: [
          { imageUrl: '/images/products/egg_foam.png', displayOrder: 0, isFeatured: true, altText: 'Mút xốp tiêu âm trứng cao cấp' },
          { imageUrl: '/images/products/egg_foam-detail.jpg', displayOrder: 1, isFeatured: false, altText: 'Chi tiết cấu trúc mút xốp tiêu âm trứng' },
          { imageUrl: '/images/products/egg_foam-installation.jpg', displayOrder: 2, isFeatured: false, altText: 'Lắp đặt mút xốp tiêu âm trứng trong phòng thu' }
        ]
      }
    },
    {
      sku: 'TC-001',
      name: 'Tấm tiêu âm Basotect Melamine Foam chống cháy',
      slug: 'tam-tieu-am-basotect-melamine',
      description: 'Tấm tiêu âm Basotect làm từ foam melamine có cấu trúc tế bào mở, tạo nên khả năng hấp thụ âm thanh tuyệt vời trên toàn dải tần số. Đặc biệt, sản phẩm có khả năng chống cháy lan cao, không phát sinh khói độc khi cháy, an toàn cho sức khỏe người sử dụng.',
      shortDescription: 'Tấm tiêu âm cao cấp chống cháy, an toàn, hiệu quả cao.',
      categoryId: catTieuAm.id,
      price: 220000,
      originalPrice: 250000,
      stockQuantity: 80,
      isFeatured: true,
      isActive: true,
      images_rel: {
        create: [
          { imageUrl: '/images/products/basotect-panel.jpg', displayOrder: 0, isFeatured: true, altText: 'Tấm tiêu âm Basotect Melamine Foam' },
          { imageUrl: '/images/products/basotect-detail.jpg', displayOrder: 1, isFeatured: false, altText: 'Chi tiết tấm tiêu âm Basotect' },
          { imageUrl: '/images/products/basotect-room.jpg', displayOrder: 2, isFeatured: false, altText: 'Ứng dụng tấm tiêu âm Basotect trong phòng họp' }
        ]
      }
    },
    // Adding the "thảm cao su" product that was referenced in the original database
    {
      sku: 'CR-001',
      name: 'Thảm Cao Su Non Cách Rung 5mm',
      slug: 'tham-cao-su-non-cach-rung-5mm',
      description: 'Thảm cao su non chuyên dụng cách rung, dày 5mm. Đặt dưới thiết bị máy móc, sàn phòng tập gym, sàn nhạc cụ để hấp thụ rung động và giảm tiếng ồn lan truyền qua kết cấu.',
      shortDescription: 'Thảm cao su cách rung cho gym, studio, thiết bị công nghiệp.',
      categoryId: catCachAm.id,
      price: 65000,
      originalPrice: 80000,
      stockQuantity: 600,
      isFeatured: true,
      isActive: true,
      images_rel: {
        create: [
          { imageUrl: '/images/products/rubber_mat.jpg', displayOrder: 0, isFeatured: true, altText: 'Thảm cao su non cách rung 5mm' },
          { imageUrl: '/images/products/rubber_mat_detail.jpg', displayOrder: 1, isFeatured: false, altText: 'Chi tiết thảm cao su cách rung' },
          { imageUrl: '/images/products/rubber_mat_installation.jpg', displayOrder: 2, isFeatured: false, altText: 'Lắp đặt thảm cao su cách rung trong công trình' }
        ]
      }
    }
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        shortDescription: product.shortDescription,
        categoryId: product.categoryId,
        price: product.price,
        originalPrice: product.originalPrice,
        stockQuantity: product.stockQuantity,
        isFeatured: product.isFeatured,
        isActive: product.isActive
      },
      create: product
    });
  }

  const flashSale = await prisma.flashSale.upsert({
    where: { slug: 'weekend-flash-sale' },
    update: {
      isActive: true,
      isFeatured: true
    },
    create: {
      name: 'Flash Sale Cuối Tuần - Ưu Đãi Lớn Cho Vật Liệu Xây Dựng',
      slug: 'weekend-flash-sale',
      description: 'Chương trình khuyến mãi đặc biệt cuối tuần với mức giảm giá hấp dẫn cho các sản phẩm cách âm, cách nhiệt bán chạy nhất. Cơ hội sở hữu vật liệu chất lượng cao với giá tốt chỉ có trong thời gian giới hạn!',
      startTime: new Date(Date.now() - 60 * 60 * 1000),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      discountPercent: 20,
      isFeatured: true,
      isActive: true,
      createdUser: { connect: { id: adminUser.id } }  // Fixed: Using the correct relation field
    }
  });

  const rockwool = await prisma.product.findUnique({ where: { slug: 'bong-khoang-rockwool' } });
  const glasswool = await prisma.product.findUnique({ where: { slug: 'bong-thuy-tinh-glasswool' } });
  const eggfoam = await prisma.product.findUnique({ where: { slug: 'mut-xop-tieu-am-trung' } });
  const rubbermat = await prisma.product.findUnique({ where: { slug: 'tham-cao-su-non-cach-rung-5mm' } });

  if (rockwool) {
    await prisma.flashSaleProduct.upsert({
      where: { flashSaleId_productId: { flashSaleId: flashSale.id, productId: rockwool.id } },
      update: { flashPrice: 120000, displayOrder: 1 },
      create: {
        flashSaleId: flashSale.id,
        productId: rockwool.id,
        flashPrice: 120000,
        displayOrder: 1
      }
    });
  }

  if (glasswool) {
    await prisma.flashSaleProduct.upsert({
      where: { flashSaleId_productId: { flashSaleId: flashSale.id, productId: glasswool.id } },
      update: { flashPrice: 96000, displayOrder: 2 },
      create: {
        flashSaleId: flashSale.id,
        productId: glasswool.id,
        flashPrice: 96000,
        displayOrder: 2
      }
    });
  }

  if (eggfoam) {
    await prisma.flashSaleProduct.upsert({
      where: { flashSaleId_productId: { flashSaleId: flashSale.id, productId: eggfoam.id } },
      update: { flashPrice: 68000, displayOrder: 3 },
      create: {
        flashSaleId: flashSale.id,
        productId: eggfoam.id,
        flashPrice: 68000,
        displayOrder: 3
      }
    });
  }

  if (rubbermat) {
    await prisma.flashSaleProduct.upsert({
      where: { flashSaleId_productId: { flashSaleId: flashSale.id, productId: rubbermat.id } },
      update: { flashPrice: 52000, displayOrder: 4 },
      create: {
        flashSaleId: flashSale.id,
        productId: rubbermat.id,
        flashPrice: 52000,
        displayOrder: 4
      }
    });
  }

  const blogCategory = await prisma.blogCategory.upsert({
    where: { slug: 'kien-thuc-chuyen-mon' },
    update: {},
    create: {
      name: 'Kiến thức chuyên môn',
      slug: 'kien-thuc-chuyen-mon',
      description: 'Bài viết tư vấn, kỹ thuật và hướng dẫn thi công',
      isActive: true
    }
  });

  const installationCategory = await prisma.blogCategory.upsert({
    where: { slug: 'huong-dan-thi-cong' },
    update: {},
    create: {
      name: 'Hướng dẫn thi công',
      slug: 'huong-dan-thi-cong',
      description: 'Các bước thi công và lắp đặt vật liệu cách âm, cách nhiệt đúng chuẩn',
      isActive: true
    }
  });

  const marketCategory = await prisma.blogCategory.upsert({
    where: { slug: 'thi-truong' },
    update: {},
    create: {
      name: 'Thị trường & Xu hướng',
      slug: 'thi-truong',
      description: 'Phân tích thị trường và xu hướng ngành vật liệu xây dựng',
      isActive: true
    }
  });

  await prisma.blogPost.upsert({
    where: { slug: 'huong-dan-thi-cong-tieu-am' },
    update: {
      status: 'published',
      publishedAt: new Date()
    },
    create: {
      title: 'Hướng dẫn thi công tiêu âm chuyên nghiệp cho phòng thu âm, karaoke',
      slug: 'huong-dan-thi-cong-tieu-am',
      excerpt: 'Bí quyết thi công tiêu âm chuyên nghiệp giúp tối ưu hóa chất lượng âm thanh trong phòng thu, phòng karaoke và các không gian cần kiểm soát âm học.',
      content: `<p><strong>Giới thiệu về vật liệu tiêu âm</strong></p>
      <p>Vật liệu tiêu âm đóng vai trò quan trọng trong việc kiểm soát âm học, giúp hấp thụ sóng âm, giảm vang vọng và cải thiện chất lượng âm thanh trong không gian kín. Việc lựa chọn và thi công vật liệu tiêu âm đúng cách là yếu tố then chốt để đạt được hiệu quả âm học mong muốn.</p>
      
      <p><strong>Các bước thi công tiêu âm chuyên nghiệp</strong></p>
      <ol>
        <li><strong>Đánh giá không gian:</strong> Đo đạc kích thước phòng, xác định điểm phản xạ âm chính và yêu cầu âm học cụ thể.</li>
        <li><strong>Lựa chọn vật liệu:</strong> Dựa trên tần số âm thanh cần xử lý, chọn loại vật liệu tiêu âm phù hợp (mút trứng, mút pyramide, tấm Basotect, v.v.)</li>
        <li><strong>Xử lý bề mặt:</strong> Làm sạch bề mặt trước khi thi công, đảm bảo bề mặt khô ráo và không có bụi bẩn.</li>
        <li><strong>Thi công:</strong> Lắp đặt vật liệu theo đúng quy trình, đảm bảo che phủ đầy đủ các điểm phản xạ âm chính.</li>
        <li><strong>Kiểm tra hiệu quả:</strong> Sử dụng thiết bị đo âm thanh để kiểm tra và đánh giá hiệu quả sau thi công.</li>
      </ol>
      
      <p><strong>Mẹo thi công hiệu quả</strong></p>
      <ul>
        <li>Sử dụng kết hợp nhiều loại vật liệu tiêu âm ở các vị trí khác nhau để đạt hiệu quả tối ưu</li>
        <li>Đảm bảo không có khe hở giữa các miếng vật liệu để tránh hiện tượng rò âm</li>
        <li>Thiết kế bố trí vật liệu theo nguyên tắc phân tán âm thanh để giảm thiểu điểm chết âm học</li>
      </ul>
      
      <p><strong>Kết luận</strong></p>
      <p>Việc thi công tiêu âm đúng kỹ thuật là yếu tố quyết định chất lượng âm học cuối cùng của không gian. Đừng ngần ngại tham khảo ý kiến chuyên gia nếu bạn chưa có kinh nghiệm trong lĩnh vực này.</p>`,
      featuredImageUrl: '/images/products/egg_foam-installation.jpg',
      categoryId: installationCategory.id,
      authorId: adminUser.id,
      status: 'published',
      publishedAt: new Date()
    }
  });

  await prisma.blogPost.upsert({
    where: { slug: 'so-sanh-vat-lieu-cach-am' },
    update: {
      status: 'published',
      publishedAt: new Date()
    },
    create: {
      title: 'So sánh chi tiết các loại vật liệu cách âm phổ biến trên thị trường',
      slug: 'so-sanh-vat-lieu-cach-am',
      excerpt: 'Phân tích ưu nhược điểm của từng loại vật liệu cách âm để giúp bạn lựa chọn giải pháp phù hợp cho công trình của mình.',
      content: `<p><strong>Giới thiệu tổng quan</strong></p>
      <p>Trong xây dựng và thiết kế nội thất, việc lựa chọn vật liệu cách âm phù hợp là yếu tố quan trọng để tạo ra không gian sống và làm việc thoải mái. Bài viết này sẽ so sánh chi tiết các loại vật liệu cách âm phổ biến hiện nay.</p>
      
      <p><strong>1. Bông khoáng Rockwool</strong></p>
      <p><em>Ưu điểm:</em></p>
      <ul>
        <li>Khả năng cách âm và cách nhiệt vượt trội</li>
        <li>Chống cháy lan hiệu quả, chịu nhiệt lên đến 1000°C</li>
        <li>Độ bền cao, không bị co rút theo thời gian</li>
        <li>An toàn cho sức khỏe, không chứa sợi asbestos</li>
      </ul>
      <p><em>Nhược điểm:</em></p>
      <ul>
        <li>Giá thành cao hơn so với một số vật liệu khác</li>
        <li>Cần bảo hộ khi thi công do sợi khoáng có thể gây ngứa</li>
      </ul>
      
      <p><strong>2. Bông thủy tinh Glasswool</strong></p>
      <p><em>Ưu điểm:</em></p>
      <ul>
        <li>Hiệu quả cách nhiệt cao, đặc biệt cho mái tôn</li>
        <li>Trọng lượng nhẹ, dễ vận chuyển và thi công</li>
        <li>Khả năng hấp thụ âm thanh tốt</li>
        <li>Giá cả phải chăng</li>
      </ul>
      <p><em>Nhược điểm:</em></p>
      <ul>
        <li>Không chống cháy tốt bằng Rockwool</li>
        <li>Dễ bị ẩm mốc nếu không được bảo vệ đúng cách</li>
      </ul>
      
      <p><strong>3. Mút xốp tiêu âm</strong></p>
      <p><em>Ưu điểm:</em></p>
      <ul>
        <li>Hiệu quả tiêu âm cao ở dải tần số trung bình và cao</li>
        <li>Thiết kế đa dạng (trứng, kim tự tháp, tổ ong)</li>
        <li>Dễ dàng thi công và tạo hình</li>
        <li>Thẩm mỹ cao, có thể in logo hoặc họa tiết</li>
      </ul>
      <p><em>Nhược điểm:</em></p>
      <ul>
        <li>Hiệu quả thấp với tần số thấp</li>
        <li>Khả năng chống cháy hạn chế</li>
        <li>Có thể bị lão hóa theo thời gian</li>
      </ul>
      
      <p><strong>Kết luận</strong></p>
      <p>Tùy vào mục đích sử dụng và điều kiện cụ thể của công trình mà bạn nên lựa chọn loại vật liệu cách âm phù hợp. Trong nhiều trường hợp, giải pháp kết hợp nhiều loại vật liệu sẽ mang lại hiệu quả tối ưu nhất.</p>`,
      featuredImageUrl: '/images/products/material-comparison.jpg',
      categoryId: blogCategory.id,
      authorId: adminUser.id,
      status: 'published',
      publishedAt: new Date()
    }
  });

  await prisma.blogPost.upsert({
    where: { slug: 'xu-huong-vat-lieu-xay-dung-2026' },
    update: {
      status: 'published',
      publishedAt: new Date()
    },
    create: {
      title: 'Xu hướng vật liệu xây dựng xanh và tiết kiệm năng lượng năm 2026',
      slug: 'xu-huong-vat-lieu-xay-dung-2026',
      excerpt: 'Tổng hợp những xu hướng mới nhất trong ngành vật liệu xây dựng, tập trung vào tính bền vững và hiệu quả năng lượng.',
      content: `<p><strong>Mở đầu</strong></p>
      <p>Năm 2026 đánh dấu sự chuyển dịch mạnh mẽ sang các giải pháp vật liệu xây dựng thân thiện với môi trường và tiết kiệm năng lượng. Các công trình ngày càng được thiết kế để tối ưu hóa hiệu suất năng lượng, đồng thời sử dụng vật liệu có nguồn gốc tái chế hoặc có thể phân hủy sinh học.</p>
      
      <p><strong>1. Vật liệu cách nhiệt sinh học</strong></p>
      <p>Xu hướng mới nổi là các vật liệu cách nhiệt làm từ sợi tự nhiên như sợi gỗ, sợi len cừu, bã mía và bông. Những vật liệu này không chỉ có hiệu quả cách nhiệt tốt mà còn thân thiện với môi trường và an toàn cho sức khỏe người sử dụng.</p>
      
      <p><strong>2. Công nghệ nano trong vật liệu xây dựng</strong></p>
      <p>Vật liệu ứng dụng công nghệ nano ngày càng được ưa chuộng nhờ các tính năng vượt trội như tự làm sạch, kháng khuẩn, chống ẩm mốc và chống cháy. Bề mặt công trình được phủ lớp nano có thể tự làm sạch dưới tác dụng của ánh sáng mặt trời.</p>
      
      <p><strong>3. Vật liệu thông minh thích ứng</strong></p>
      <p>Đây là nhóm vật liệu có thể thay đổi tính chất vật lý theo điều kiện môi trường. Ví dụ: kính điện sắc có thể thay đổi độ trong suốt, vật liệu thay đổi màu sắc theo nhiệt độ, hoặc vật liệu có thể tự vá vết nứt nhỏ.</p>
      
      <p><strong>4. Tái chế và tái sử dụng vật liệu</strong></p>
      <p>Ngành xây dựng đang hướng tới nền kinh tế tuần hoàn với việc tái chế và tái sử dụng vật liệu xây dựng. Gạch làm từ rác thải xây dựng, bê tông tái chế, và thép tái chế đang trở thành lựa chọn phổ biến.</p>
      
      <p><strong>Áp dụng cho Việt Nam</strong></p>
      <p>Ở Việt Nam, các vật liệu cách âm, cách nhiệt truyền thống như Rockwool, Glasswool vẫn giữ vai trò quan trọng, nhưng đang dần được bổ sung bởi các giải pháp mới thân thiện môi trường hơn. Việc kết hợp giữa công nghệ hiện đại và vật liệu địa phương sẽ là xu hướng phát triển bền vững trong tương lai.</p>`,
      featuredImageUrl: '/images/products/green-building.jpg',
      categoryId: marketCategory.id,
      authorId: adminUser.id,
      status: 'published',
      publishedAt: new Date()
    }
  });

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });