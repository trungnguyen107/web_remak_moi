import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@remak/database';

@Injectable()
export class FlashSalesService {
  async findAll(opts: { page: number; limit: number }) {
    const { page, limit } = opts;
    const [items, total] = await Promise.all([
      prisma.flash_sales.findMany({
        include: { flash_sale_products: { include: { products: { select: { id: true, name: true, sku: true, price: true } } } } },
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.flash_sales.count(),
    ]);
    return {
      data: items.map(this.format),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    const fs = await prisma.flash_sales.findUnique({
      where: { id },
      include: { flash_sale_products: { include: { products: { select: { id: true, name: true, sku: true, price: true } } } } },
    });
    if (!fs) throw new NotFoundException('Flash sale không tồn tại');
    return this.format(fs);
  }

  async create(data: any) {
    const slug = data.slug || data.name
      .toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
      + '-' + Date.now();

    const record = await prisma.flash_sales.create({
      data: {
        name: data.name, slug,
        description: data.description || null,
        banner_image_url: data.bannerImageUrl || null,
        start_time: new Date(data.startTime),
        end_time: new Date(data.endTime),
        discount_type: data.discountType || 'percent',
        discount_value: data.discountValue ? Number(data.discountValue) : null,
        discount_percent: data.discountPercent ? Number(data.discountPercent) : null,
        quantity_limit: data.quantityLimit ? Number(data.quantityLimit) : null,
        is_featured: data.isFeatured ?? false,
        is_active: data.isActive !== false,
      },
    });
    return this.format(record);
  }

  async update(id: number, data: any) {
    const existing = await prisma.flash_sales.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Flash sale không tồn tại');

    const updated = await prisma.flash_sales.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.bannerImageUrl !== undefined && { banner_image_url: data.bannerImageUrl }),
        ...(data.startTime !== undefined && { start_time: new Date(data.startTime) }),
        ...(data.endTime !== undefined && { end_time: new Date(data.endTime) }),
        ...(data.discountType !== undefined && { discount_type: data.discountType }),
        ...(data.discountValue !== undefined && { discount_value: data.discountValue !== null ? Number(data.discountValue) : null }),
        ...(data.discountPercent !== undefined && { discount_percent: data.discountPercent !== null ? Number(data.discountPercent) : null }),
        ...(data.quantityLimit !== undefined && { quantity_limit: data.quantityLimit !== null ? Number(data.quantityLimit) : null }),
        ...(data.isFeatured !== undefined && { is_featured: data.isFeatured }),
        ...(data.isActive !== undefined && { is_active: data.isActive }),
      },
    });
    return this.format(updated);
  }

  async remove(id: number) {
    const existing = await prisma.flash_sales.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Flash sale không tồn tại');
    await prisma.flash_sale_products.deleteMany({ where: { flash_sale_id: id } });
    await prisma.flash_sales.delete({ where: { id } });
    return { success: true };
  }

  async addProduct(flashSaleId: number, data: { productId: number; flashPrice: number; quantityLimit?: number }) {
    const fs = await prisma.flash_sales.findUnique({ where: { id: flashSaleId } });
    if (!fs) throw new NotFoundException('Flash sale không tồn tại');
    const product = await prisma.products.findUnique({ where: { id: data.productId } });
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');

    const existing = await prisma.flash_sale_products.findFirst({
      where: { flash_sale_id: flashSaleId, product_id: data.productId },
    });
    if (existing) {
      return prisma.flash_sale_products.update({
        where: { id: existing.id },
        data: { flash_price: data.flashPrice, quantity_limit: data.quantityLimit || null },
      });
    }

    return prisma.flash_sale_products.create({
      data: {
        flash_sale_id: flashSaleId, product_id: data.productId,
        flash_price: data.flashPrice,
        quantity_limit: data.quantityLimit || null,
      },
    });
  }

  async removeProduct(flashSaleId: number, productId: number) {
    await prisma.flash_sale_products.deleteMany({
      where: { flash_sale_id: flashSaleId, product_id: productId },
    });
    return { success: true };
  }

  private format(fs: any) {
    const now = new Date();
    let statusTag = 'upcoming';
    if (fs.start_time <= now && fs.end_time >= now) statusTag = 'active';
    else if (fs.end_time < now) statusTag = 'ended';

    return {
      id: fs.id, name: fs.name, slug: fs.slug, description: fs.description,
      bannerImageUrl: fs.banner_image_url,
      startTime: fs.start_time, endTime: fs.end_time,
      discountType: fs.discount_type,
      discountValue: fs.discount_value ? Number(fs.discount_value) : null,
      discountPercent: fs.discount_percent ? Number(fs.discount_percent) : null,
      quantityLimit: fs.quantity_limit, quantitySold: fs.quantity_sold ?? 0,
      isFeatured: fs.is_featured, isActive: fs.is_active,
      statusTag,
      products: (fs.flash_sale_products ?? []).map((fsp: any) => ({
        id: fsp.product_id,
        name: fsp.products?.name,
        sku: fsp.products?.sku,
        originalPrice: fsp.products?.price ? Number(fsp.products.price) : 0,
        flashPrice: Number(fsp.flash_price),
        quantityLimit: fsp.quantity_limit,
        quantitySold: fsp.quantity_sold ?? 0,
      })),
      createdAt: fs.created_at,
    };
  }
}
