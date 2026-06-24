import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { prisma } from '@remak/database';

@Injectable()
export class DiscountsService {
  async findAll(opts: { page: number; limit: number; q?: string }) {
    const { page, limit, q } = opts;
    const where: any = {};
    if (q) where.OR = [
      { code: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];

    const [items, total] = await Promise.all([
      prisma.discount_codes.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.discount_codes.count({ where }),
    ]);

    return {
      data: items.map(this.format),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async validate(code: string) {
    const discount = await prisma.discount_codes.findFirst({
      where: { code: { equals: code, mode: 'insensitive' }, is_active: true },
    });
    if (!discount) throw new NotFoundException('Mã giảm giá không hợp lệ hoặc đã hết hạn');

    const now = new Date();
    if (discount.valid_from && discount.valid_from > now)
      throw new BadRequestException('Mã chưa có hiệu lực');
    if (discount.valid_until && discount.valid_until < now)
      throw new BadRequestException('Mã đã hết hạn');
    if (discount.usage_limit && (discount.used_count ?? 0) >= discount.usage_limit)
      throw new BadRequestException('Mã đã được dùng hết lượt');

    return this.format(discount);
  }

  async create(data: any) {
    const existing = await prisma.discount_codes.findFirst({
      where: { code: { equals: data.code, mode: 'insensitive' } },
    });
    if (existing) throw new ConflictException('Mã giảm giá đã tồn tại');

    const record = await prisma.discount_codes.create({
      data: {
        code: data.code.toUpperCase(),
        description: data.description || null,
        discount_type: data.discountType || 'percent',
        discount_value: data.discountValue ? Number(data.discountValue) : null,
        discount_percent: data.discountPercent ? Number(data.discountPercent) : null,
        min_order_value: data.minOrderValue ? Number(data.minOrderValue) : null,
        max_discount_amount: data.maxDiscountAmount ? Number(data.maxDiscountAmount) : null,
        usage_limit: data.usageLimit ? Number(data.usageLimit) : null,
        valid_from: data.validFrom ? new Date(data.validFrom) : null,
        valid_until: data.validUntil ? new Date(data.validUntil) : null,
        is_active: data.isActive !== false,
      },
    });
    return this.format(record);
  }

  async update(id: number, data: any) {
    const existing = await prisma.discount_codes.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Không tìm thấy mã giảm giá');

    if (data.code && data.code.toUpperCase() !== existing.code) {
      const dup = await prisma.discount_codes.findFirst({
        where: { code: { equals: data.code, mode: 'insensitive' } },
      });
      if (dup) throw new ConflictException('Mã giảm giá đã tồn tại');
    }

    const updated = await prisma.discount_codes.update({
      where: { id },
      data: {
        ...(data.code !== undefined && { code: data.code.toUpperCase() }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.discountType !== undefined && { discount_type: data.discountType }),
        ...(data.discountValue !== undefined && { discount_value: data.discountValue !== null ? Number(data.discountValue) : null }),
        ...(data.discountPercent !== undefined && { discount_percent: data.discountPercent !== null ? Number(data.discountPercent) : null }),
        ...(data.minOrderValue !== undefined && { min_order_value: data.minOrderValue !== null ? Number(data.minOrderValue) : null }),
        ...(data.maxDiscountAmount !== undefined && { max_discount_amount: data.maxDiscountAmount !== null ? Number(data.maxDiscountAmount) : null }),
        ...(data.usageLimit !== undefined && { usage_limit: data.usageLimit !== null ? Number(data.usageLimit) : null }),
        ...(data.validFrom !== undefined && { valid_from: data.validFrom ? new Date(data.validFrom) : null }),
        ...(data.validUntil !== undefined && { valid_until: data.validUntil ? new Date(data.validUntil) : null }),
        ...(data.isActive !== undefined && { is_active: data.isActive }),
      },
    });
    return this.format(updated);
  }

  async remove(id: number) {
    const existing = await prisma.discount_codes.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Không tìm thấy mã giảm giá');

    const orderCount = await prisma.orders.count({ where: { discount_code_id: id } });
    if (orderCount > 0)
      throw new ForbiddenException(`Không thể xóa: mã đã được dùng trong ${orderCount} đơn hàng. Hãy vô hiệu hóa thay vì xóa.`);

    await prisma.discount_codes.delete({ where: { id } });
    return { success: true };
  }

  private format(d: any) {
    return {
      id: d.id, code: d.code, description: d.description,
      discountType: d.discount_type,
      discountValue: d.discount_value ? Number(d.discount_value) : null,
      discountPercent: d.discount_percent ? Number(d.discount_percent) : null,
      minOrderValue: d.min_order_value ? Number(d.min_order_value) : null,
      maxDiscountAmount: d.max_discount_amount ? Number(d.max_discount_amount) : null,
      usageLimit: d.usage_limit, usedCount: d.used_count,
      validFrom: d.valid_from, validUntil: d.valid_until,
      isActive: d.is_active, createdAt: d.created_at,
    };
  }
}
