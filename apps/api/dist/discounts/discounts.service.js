"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscountsService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
let DiscountsService = class DiscountsService {
    async findAll(opts) {
        const { page, limit, q } = opts;
        const where = {};
        if (q)
            where.OR = [
                { code: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
            ];
        const [items, total] = await Promise.all([
            database_1.prisma.discount_codes.findMany({
                where,
                orderBy: { created_at: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            database_1.prisma.discount_codes.count({ where }),
        ]);
        return {
            data: items.map(this.format),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async validate(code) {
        const discount = await database_1.prisma.discount_codes.findFirst({
            where: { code: { equals: code, mode: 'insensitive' }, is_active: true },
        });
        if (!discount)
            throw new common_1.NotFoundException('Mã giảm giá không hợp lệ hoặc đã hết hạn');
        const now = new Date();
        if (discount.valid_from && discount.valid_from > now)
            throw new common_1.BadRequestException('Mã chưa có hiệu lực');
        if (discount.valid_until && discount.valid_until < now)
            throw new common_1.BadRequestException('Mã đã hết hạn');
        if (discount.usage_limit && (discount.used_count ?? 0) >= discount.usage_limit)
            throw new common_1.BadRequestException('Mã đã được dùng hết lượt');
        return this.format(discount);
    }
    async create(data) {
        const existing = await database_1.prisma.discount_codes.findFirst({
            where: { code: { equals: data.code, mode: 'insensitive' } },
        });
        if (existing)
            throw new common_1.ConflictException('Mã giảm giá đã tồn tại');
        const record = await database_1.prisma.discount_codes.create({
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
    async update(id, data) {
        const existing = await database_1.prisma.discount_codes.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Không tìm thấy mã giảm giá');
        if (data.code && data.code.toUpperCase() !== existing.code) {
            const dup = await database_1.prisma.discount_codes.findFirst({
                where: { code: { equals: data.code, mode: 'insensitive' } },
            });
            if (dup)
                throw new common_1.ConflictException('Mã giảm giá đã tồn tại');
        }
        const updated = await database_1.prisma.discount_codes.update({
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
    async remove(id) {
        const existing = await database_1.prisma.discount_codes.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Không tìm thấy mã giảm giá');
        const orderCount = await database_1.prisma.orders.count({ where: { discount_code_id: id } });
        if (orderCount > 0)
            throw new common_1.ForbiddenException(`Không thể xóa: mã đã được dùng trong ${orderCount} đơn hàng. Hãy vô hiệu hóa thay vì xóa.`);
        await database_1.prisma.discount_codes.delete({ where: { id } });
        return { success: true };
    }
    format(d) {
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
};
exports.DiscountsService = DiscountsService;
exports.DiscountsService = DiscountsService = __decorate([
    (0, common_1.Injectable)()
], DiscountsService);
//# sourceMappingURL=discounts.service.js.map