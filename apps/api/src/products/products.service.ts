import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { prisma } from '@remak/database';

function removeAccents(s: string | null | undefined): string {
  if (!s) return '';
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

const PRODUCT_INCLUDE = {
  categories: { select: { id: true, name: true, slug: true } },
  product_images: { orderBy: { display_order: 'asc' as const } },
  product_variants: { orderBy: { id: 'asc' as const } },
};

const TTL_LIST = 10_000;   // 10s (dev-friendly)
const TTL_DETAIL = 30_000; // 30s

@Injectable()
export class ProductsService {
  constructor(@Inject(CACHE_MANAGER) private cache: any) {}

  // ─── Public ────────────────────────────────────────────────────────────
  async findAll(opts: {
    q?: string;
    category?: string;
    page?: number;
    limit?: number;
    featured?: boolean;
  }) {
    const { q, category, page = 1, limit = 20, featured } = opts;
    const cacheKey = `products:list:${JSON.stringify(opts)}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    // NOT false matches both true and NULL (imported products may have is_active = null)
    const where: any = { NOT: { is_active: false } };
    if (category) where.categories = { slug: category };
    if (featured) where.is_featured = true;

    let items: any[] = [];
    let total = 0;

    if (q) {
      // Lấy toàn bộ sản phẩm thỏa mãn điều kiện active/category để search in-memory
      const allItems = await prisma.products.findMany({
        where,
        include: PRODUCT_INCLUDE,
        orderBy: [{ is_featured: 'desc' }, { created_at: 'desc' }],
      });

      const qNorm = removeAccents(q).toLowerCase().trim();
      const qWords = qNorm.split(/\s+/).filter(Boolean);

      const itemsWithScore = allItems
        .map((p: any) => {
          const nameNorm = removeAccents(p.name || '').toLowerCase();
          const skuNorm = removeAccents(p.sku || '').toLowerCase();
          const slugNorm = removeAccents(p.slug || '').toLowerCase();
          const descNorm = removeAccents(p.description || '').toLowerCase();
          const shortDescNorm = removeAccents(p.short_description || '').toLowerCase();

          let score = 0;

          // Rank 1: Direct phrase match in name (highest priority)
          if (nameNorm.includes(qNorm)) {
            score += 1000 + (nameNorm.startsWith(qNorm) ? 500 : 0) - nameNorm.indexOf(qNorm);
          }
          // Rank 2: Direct phrase match in SKU or slug
          else if (skuNorm.includes(qNorm) || slugNorm.includes(qNorm)) {
            score += 500;
          }
          // Rank 3: Direct phrase match in description or short description
          else if (descNorm.includes(qNorm) || shortDescNorm.includes(qNorm)) {
            score += 200;
          }
          // Rank 4: All words of the query match within the name
          else if (qWords.length > 1 && qWords.every(word => nameNorm.includes(word))) {
            score += 100;
          }
          // Rank 5: All words of the query match across name, sku, slug, description, short_description
          else if (
            qWords.every(word =>
              nameNorm.includes(word) ||
              skuNorm.includes(word) ||
              slugNorm.includes(word) ||
              descNorm.includes(word) ||
              shortDescNorm.includes(word)
            )
          ) {
            score += 10;
          }

          return { product: p, score };
        })
        .filter((item: any) => item.score > 0);

      // Sort by score descending, then by is_featured, then by created_at
      itemsWithScore.sort((a: any, b: any) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        const aFeatured = a.product.is_featured ? 1 : 0;
        const bFeatured = b.product.is_featured ? 1 : 0;
        if (bFeatured !== aFeatured) {
          return bFeatured - aFeatured;
        }
        const aTime = a.product.created_at ? new Date(a.product.created_at).getTime() : 0;
        const bTime = b.product.created_at ? new Date(b.product.created_at).getTime() : 0;
        return bTime - aTime;
      });

      const filtered = itemsWithScore.map((item: any) => item.product);
      total = filtered.length;
      items = filtered.slice((page - 1) * limit, page * limit);
    } else {
      const [dbItems, dbTotal] = await Promise.all([
        prisma.products.findMany({
          where,
          include: PRODUCT_INCLUDE,
          orderBy: [{ is_featured: 'desc' }, { created_at: 'desc' }],
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.products.count({ where }),
      ]);
      items = dbItems;
      total = dbTotal;
    }

    const result = {
      data: items.map(this.format),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
    await this.cache.set(cacheKey, result, TTL_LIST);
    return result;
  }

  async findBySlug(slug: string) {
    const cacheKey = `products:slug:${slug}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const product = await prisma.products.findUnique({
      where: { slug },
      include: {
        ...PRODUCT_INCLUDE,
        product_variants: true,
        product_reviews: {
          where: { is_approved: true },
          take: 10,
          orderBy: { created_at: 'desc' },
        },
        brands: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');

    await prisma.products.update({
      where: { id: product.id },
      data: { view_count: { increment: 1 } },
    });

    const result = this.format(product);

    // Check if this product is in an active flash sale
    const now = new Date();
    const activeFsp = await prisma.flash_sale_products.findFirst({
      where: {
        product_id: product.id,
        flash_sales: {
          is_active: true,
          start_time: { lte: now },
          end_time: { gte: now },
        }
      },
      include: {
        flash_sales: true
      }
    });

    if (activeFsp) {
      result.originalPrice = result.price;
      result.price = Number(activeFsp.flash_price);
      (result as any).flashSale = {
        id: activeFsp.flash_sales.id,
        name: activeFsp.flash_sales.name,
        endTime: activeFsp.flash_sales.end_time.toISOString(),
        startTime: activeFsp.flash_sales.start_time.toISOString(),
        quantityLimit: activeFsp.quantity_limit,
        quantitySold: activeFsp.quantity_sold ?? 0,
      };
    }

    await this.cache.set(cacheKey, result, TTL_DETAIL);
    return result;
  }

  async findFlashSale(limit = 8) {
    const cacheKey = `products:flash-sale:${limit}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const now = new Date();
    // Query active flash sale
    const activeSale = await prisma.flash_sales.findFirst({
      where: {
        is_active: true,
        start_time: { lte: now },
        end_time: { gte: now },
      },
      include: {
        flash_sale_products: {
          include: {
            products: {
              include: {
                categories: true,
                brands: true,
                product_variants: true,
                product_reviews: true,
              }
            }
          },
          orderBy: { display_order: 'asc' },
          take: limit,
        }
      }
    });

    if (!activeSale) {
      return [];
    }

    const result = activeSale.flash_sale_products.map((fsp: any) => {
      const formatted = this.format(fsp.products);
      formatted.originalPrice = formatted.price;
      formatted.price = Number(fsp.flash_price);
      (formatted as any).flashSale = {
        id: activeSale.id,
        name: activeSale.name,
        endTime: activeSale.end_time.toISOString(),
        startTime: activeSale.start_time.toISOString(),
        quantityLimit: fsp.quantity_limit,
        quantitySold: fsp.quantity_sold ?? 0,
      };
      return formatted;
    });

    await this.cache.set(cacheKey, result, TTL_LIST);
    return result;
  }

  // ─── Admin methods ──────────────────────────────────────────────────────
  async adminFindAll(opts: { page?: number; limit?: number; q?: string }) {
    const { page = 1, limit = 20, q } = opts;
    const where: any = {};
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
        { slug: { contains: q, mode: 'insensitive' } },
        { short_description: { contains: q, mode: 'insensitive' } },
        {
          product_variants: {
            some: {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { sku: { contains: q, mode: 'insensitive' } },
              ],
            },
          },
        },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.products.findMany({
        where,
        include: PRODUCT_INCLUDE,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.products.count({ where }),
    ]);

    return {
      data: items.map(this.format),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async adminFindById(id: number) {
    const product = await prisma.products.findUnique({
      where: { id },
      include: {
        ...PRODUCT_INCLUDE,
        product_variants: true,
        brands: { select: { id: true, name: true, slug: true } },
      },
    });
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');
    return this.format(product);
  }

  async adminFindVariantById(id: number) {
    const variant = await prisma.product_variants.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            categories: { select: { id: true, name: true, slug: true } },
            product_images: { orderBy: { display_order: 'asc' as const } },
            product_variants: { orderBy: { id: 'asc' as const } },
          },
        },
      },
    });
    if (!variant) throw new NotFoundException('Biến thể không tồn tại');

    return {
      id: variant.id,
      productId: variant.product_id,
      product: variant.products ? this.format(variant.products) : null,
      sku: variant.sku,
      name: variant.name,
      price: variant.price ? Number(variant.price) : null,
      stockQuantity: variant.stock_quantity ?? 0,
      imageUrl: variant.image_url ?? null,
      isActive: variant.is_active ?? true,
      attributes: variant.variant_attributes ?? null,
      rawAttributes: variant.variant_attributes ?? null,
    };
  }

  async adminUpdate(id: number, data: any) {
    const existing = await prisma.products.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Sản phẩm không tồn tại');

    try {
      await prisma.products.update({
        where: { id },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.slug !== undefined && { slug: data.slug }),
          ...(data.sku !== undefined && { sku: data.sku }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.shortDescription !== undefined && { short_description: data.shortDescription }),
          ...(data.price !== undefined && { price: data.price }),
          ...(data.originalPrice !== undefined && { original_price: data.originalPrice }),
          ...(data.categoryId !== undefined && { category_id: data.categoryId }),
          ...(data.isActive !== undefined && { is_active: data.isActive }),
          ...(data.isFeatured !== undefined && { is_featured: data.isFeatured }),
          ...(data.metaTitle !== undefined && { meta_title: data.metaTitle }),
          ...(data.metaDescription !== undefined && { meta_description: data.metaDescription }),
          ...(data.metaKeywords !== undefined && { meta_keywords: data.metaKeywords }),
          ...(data.attributes !== undefined && { attributes: data.attributes }),
          ...(data.stockQuantity !== undefined && { stock_quantity: data.stockQuantity }),
          ...(data.erp_item_code !== undefined && { erp_item_code: data.erp_item_code }),
          updated_at: new Date(),
        },
      });

      // Update images if provided
      if (Array.isArray(data.images)) {
        await prisma.product_images.deleteMany({ where: { product_id: id } });
        if (data.images.length > 0) {
          await prisma.product_images.createMany({
            data: data.images.map((url: string, idx: number) => ({
              product_id: id,
              image_url: url,
              alt_text: data.name || existing.name,
              display_order: idx,
              is_featured: idx === 0,
            })),
          });
        }
        await prisma.products.update({
          where: { id },
          data: { images: data.images as any },
        });
      }

      // Update variants if provided
      if (Array.isArray(data.variants)) {
        await prisma.product_variants.deleteMany({ where: { product_id: id } });
        if (data.variants.length > 0) {
          await prisma.product_variants.createMany({
            data: data.variants.map((v: any) => ({
              product_id: id,
              sku: v.sku,
              name: v.name || v.variant_name || null,
              price: v.price ? Number(v.price) : Number(existing.price),
              stock_quantity: v.stock_quantity ? Number(v.stock_quantity) : 0,
              image_url: v.image_url || v.imageUrl || null,
              is_active: v.is_active !== undefined ? Boolean(v.is_active) : true,
              variant_attributes: v.attributes ? (typeof v.attributes === 'string' ? v.attributes : JSON.stringify(v.attributes)) : null,
              erp_item_code: v.erp_item_code || null,
            })),
          });
        }
      }

      await this.cache.del(`products:slug:${existing.slug}`);
      if (data.slug && data.slug !== existing.slug) {
        await this.cache.del(`products:slug:${data.slug}`);
      }
      // Reset list caches so changes appear immediately on the storefront
      try { await (this.cache as any).reset(); } catch { /* in-memory TTL handles expiry */ }
      return this.adminFindById(id);
    } catch (e: any) { this.handlePrismaError(e, 'sản phẩm'); }
  }

  /**
   * Thay thế toàn bộ hình ảnh sản phẩm.
   * images: mảng URL (ảnh đầu tiên = ảnh chính).
   */
  async adminUpdateImages(id: number, images: string[]) {
    const existing = await prisma.products.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Sản phẩm không tồn tại');

    try {
      // Xóa ảnh cũ
      await prisma.product_images.deleteMany({ where: { product_id: id } });

      // Thêm ảnh mới
      if (images.length > 0) {
        await prisma.product_images.createMany({
          data: images.map((url, idx) => ({
            product_id: id,
            image_url: url,
            alt_text: existing.name,
            display_order: idx,
            is_featured: idx === 0,
          })),
        });
      }

      // Cập nhật JSON field
      await prisma.products.update({
        where: { id },
        data: { images: images as any, updated_at: new Date() },
      });

      await this.cache.del(`products:slug:${existing.slug}`);
      return this.adminFindById(id);
    } catch (e: any) { this.handlePrismaError(e, 'hình ảnh sản phẩm'); }
  }

  async adminUpdateVariant(id: number, data: any) {
    const existing = await prisma.product_variants.findUnique({
      where: { id },
      include: { products: true },
    });
    if (!existing) throw new NotFoundException('Biến thể không tồn tại');

    try {
      await prisma.product_variants.update({
        where: { id },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.sku !== undefined && { sku: data.sku }),
          ...(data.price !== undefined && { price: Number(data.price) }),
          ...(data.stockQuantity !== undefined && { stock_quantity: Number(data.stockQuantity) }),
          ...(data.imageUrl !== undefined && { image_url: data.imageUrl }),
          ...(data.isActive !== undefined && { is_active: Boolean(data.isActive) }),
          ...(data.attributes !== undefined && {
            variant_attributes: typeof data.attributes === 'string'
              ? data.attributes
              : JSON.stringify(data.attributes),
          }),
        },
      });

      await this.cache.del(`products:slug:${existing.products.slug}`);
      return this.adminFindVariantById(id);
    } catch (e: any) { this.handlePrismaError(e, 'biến thể'); }
  }

  async adminAddVariant(productId: number, data: any) {
    const product = await prisma.products.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');

    try {
      const variant = await prisma.product_variants.create({
        data: {
          product_id: productId,
          sku: data.sku || `${product.sku}-VAR-${Date.now()}`,
          name: data.name || null,
          price: data.price ? Number(data.price) : Number(product.price),
          stock_quantity: data.stock_quantity ? Number(data.stock_quantity) : 0,
          image_url: data.image_url || null,
          is_active: data.is_active !== undefined ? Boolean(data.is_active) : true,
          variant_attributes: data.attributes
            ? (typeof data.attributes === 'string' ? data.attributes : JSON.stringify(data.attributes))
            : null,
        },
      });

      await this.cache.del(`products:slug:${product.slug}`);
      return variant;
    } catch (e: any) { this.handlePrismaError(e, 'biến thể'); }
  }

  async adminDeleteVariant(variantId: number) {
    const variant = await prisma.product_variants.findUnique({
      where: { id: variantId },
      include: { products: true },
    });
    if (!variant) throw new NotFoundException('Biến thể không tồn tại');

    try {
      await prisma.product_variants.delete({ where: { id: variantId } });
      await this.cache.del(`products:slug:${variant.products.slug}`);
      return { success: true, id: variantId };
    } catch (e: any) {
      if (e?.code === 'P2003') {
        throw new BadRequestException('Không thể xóa biến thể vì đang nằm trong đơn hàng hoặc giỏ hàng.');
      }
      this.handlePrismaError(e, 'biến thể');
    }
  }

  async adminCreate(data: any) {
    // Auto-generate slug from name if not provided
    const slug = data.slug || data.name
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim().replace(/\s+/g, '-');

    const sku = data.sku || data.erp_item_code || `SKU-${Date.now()}`;

    if (!data.categoryId) {
      throw new BadRequestException('Vui lòng chọn danh mục sản phẩm');
    }

    try {
    const product = await prisma.products.create({
      data: {
        name: data.name,
        slug,
        sku,
        description: data.description || '',
        short_description: data.shortDescription || null,
        category_id: Number(data.categoryId),
        price: data.price ? Number(data.price) : 0,
        stock_quantity: data.stockQuantity ? Number(data.stockQuantity) : 0,
        meta_title: data.metaTitle || null,
        meta_description: data.metaDescription || null,
        meta_keywords: data.metaKeywords || null,
        attributes: data.attributes ? (typeof data.attributes === 'string' ? data.attributes : JSON.stringify(data.attributes)) : null,
        is_active: data.isActive !== undefined ? Boolean(data.isActive) : true,
        is_featured: data.isFeatured !== undefined ? Boolean(data.isFeatured) : false,
        ...(data.erp_item_code ? { erp_item_code: data.erp_item_code } : {}),
      },
      include: PRODUCT_INCLUDE,
    });

    // Save images if provided
    if (data.images && data.images.length > 0) {
      await prisma.product_images.createMany({
        data: data.images.map((url: string, idx: number) => ({
          product_id: product.id,
          image_url: url,
          alt_text: product.name,
          display_order: idx,
          is_featured: idx === 0,
        })),
      });
      await prisma.products.update({
        where: { id: product.id },
        data: { images: data.images as any },
      });
    }

    // Save variants if provided
    if (data.variants && data.variants.length > 0) {
      await prisma.product_variants.createMany({
        data: data.variants.map((v: any) => ({
          product_id: product.id,
          sku: v.sku,
          name: v.name || v.variant_name || null,
          price: v.price ? Number(v.price) : Number(product.price),
          stock_quantity: v.stock_quantity ? Number(v.stock_quantity) : 0,
          image_url: v.image_url || v.imageUrl || null,
          is_active: v.is_active !== undefined ? Boolean(v.is_active) : true,
          variant_attributes: v.attributes ? (typeof v.attributes === 'string' ? v.attributes : JSON.stringify(v.attributes)) : null,
          erp_item_code: v.erp_item_code || null,
        })),
      });
    }

    // Invalidate list caches so the new product appears immediately
    try { await (this.cache as any).reset(); } catch { /* in-memory TTL handles expiry */ }
    return this.adminFindById(product.id);
    } catch (e: any) { this.handlePrismaError(e, 'sản phẩm'); }
  }

  private handlePrismaError(e: any, context = 'sản phẩm'): never {
    if (e?.code === 'P2002') {
      const field = e?.meta?.target?.[0] || 'field';
      throw new BadRequestException(`${field === 'slug' ? 'Đường dẫn (slug)' : field === 'sku' ? 'Mã SKU' : field} đã tồn tại. Vui lòng dùng giá trị khác.`);
    }
    if (e?.code === 'P2003') {
      throw new BadRequestException('Danh mục không tồn tại.');
    }
    throw e;
  }

  async adminDelete(id: number) {
    const existing = await prisma.products.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Sản phẩm không tồn tại');

    try {
      // Check if product has any associated order items
      const orderItem = await prisma.order_items.findFirst({
        where: { product_id: id }
      });

      if (orderItem) {
        // Soft delete the product if it has orders to maintain database and order history integrity
        await prisma.products.update({
          where: { id },
          data: { is_active: false }
        });
        await this.cache.del(`products:slug:${existing.slug}`);
        try { await (this.cache as any).reset(); } catch { }
        return { 
          success: true, 
          id, 
          softDeleted: true, 
          message: 'Sản phẩm đã phát sinh đơn hàng nên không thể xóa hoàn toàn. Hệ thống đã tự động chuyển trạng thái ngừng hoạt động (ẩn sản phẩm).' 
        };
      }

      // No orders exist. Safely cascade delete related entries in order of dependencies.
      await prisma.cart_items.deleteMany({ where: { product_id: id } });
      await prisma.analytics_events.deleteMany({ where: { product_id: id } });
      await prisma.faqs.deleteMany({ where: { product_id: id } });
      await prisma.flash_sale_products.deleteMany({ where: { product_id: id } });
      await prisma.customer_wishlist.deleteMany({ where: { product_id: id } });
      await prisma.product_reviews.deleteMany({ where: { product_id: id } });
      await prisma.product_images.deleteMany({ where: { product_id: id } });
      await prisma.product_variants.deleteMany({ where: { product_id: id } });

      await prisma.products.delete({ where: { id } });

      await this.cache.del(`products:slug:${existing.slug}`);
      try { await (this.cache as any).reset(); } catch { }
      return { success: true, id, softDeleted: false };
    } catch (e: any) {
      this.handlePrismaError(e, 'sản phẩm');
    }
  }

  /**
   * Mock ERP sync - returns sample product data based on item code.
   * Replace with real ERP API call when available.
   */
  erpSync(itemCode: string) {
    const mockDb: Record<string, any> = {
      'RMKCA-001': { name: 'Bông khoáng cách âm REMAK 50mm', category: 'cach-am', price: 185000, description: 'Bông khoáng cách âm dày 50mm, mật độ 80kg/m3, chống cháy cấp A1.' },
      'RMKCA-002': { name: 'Tấm cách âm REMAK Studio 100mm', category: 'cach-am', price: 320000, description: 'Tấm cách âm dày 100mm dùng cho phòng thu, hội trường.' },
      'RMKCN-001': { name: 'Bông thủy tinh cách nhiệt REMAK 75mm', category: 'cach-nhiet', price: 95000, description: 'Bông thủy tinh cách nhiệt 75mm, chịu nhiệt đến 500°C.' },
      'RMKBO-001': { name: 'Ống bảo ôn Rubber Foam 25mm', category: 'bao-on', price: 45000, description: 'Ống bảo ôn cao su lưu hóa EPDM, dùng cho đường ống lạnh.' },
    };

    const product = mockDb[itemCode.toUpperCase()];
    if (!product) {
      return {
        found: false,
        message: `Không tìm thấy mã ERP "${itemCode}" trong hệ thống. Vui lòng nhập thủ công.`,
      };
    }

    return { found: true, data: product };
  }


  private format(p: any) {
    // Priority: product_images table > JSON images field
    let images: string[] = [];
    if (p.product_images && p.product_images.length > 0) {
      images = p.product_images.map((img: any) => img.image_url).filter(Boolean);
    } else if (p.images) {
      if (Array.isArray(p.images)) {
        images = p.images.filter(Boolean);
      } else if (typeof p.images === 'string') {
        try { images = JSON.parse(p.images); } catch { images = []; }
      }
    }

    let parsedAttributes: any = null;
    if (p.attributes) {
      if (typeof p.attributes === 'string') {
        try { parsedAttributes = JSON.parse(p.attributes); } catch { parsedAttributes = {}; }
      } else {
        parsedAttributes = p.attributes;
      }
    }

    return {
      id: p.id,
      sku: p.sku,
      name: p.name,
      slug: p.slug,
      price: p.price ? Number(p.price) : 0,
      originalPrice: p.original_price ? Number(p.original_price) : null,
      images,
      category: p.categories ?? null,
      brand: p.brands ?? null,
      description: p.description,
      shortDescription: p.short_description,
      specifications: p.specifications,
      isFeatured: p.is_featured,
      isActive: p.is_active,
      avgRating: Number(p.avg_rating ?? 0),
      reviewCount: p.review_count ?? 0,
      viewCount: p.view_count ?? 0,
      stockQuantity: p.stock_quantity ?? 0,
      variants: (p.product_variants ?? []).map((v: any) => ({
        ...v,
        price: v.price !== null && v.price !== undefined ? Number(v.price) : null,
        stock_quantity: v.stock_quantity ?? 0,
      })),
      reviews: (p.product_reviews ?? []).map((r: any) => ({
        id: r.id,
        rating: r.rating,
        reviewerName: r.reviewer_name,
        comment: r.content,
        createdAt: r.created_at,
      })),
      metaTitle: p.meta_title ?? null,
      metaDescription: p.meta_description ?? null,
      metaKeywords: p.meta_keywords ?? null,
      attributes: parsedAttributes,
      unit: parsedAttributes?.unit ?? null,
    };
  }
}
