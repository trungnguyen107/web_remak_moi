"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
const bcrypt = __importStar(require("bcryptjs"));
let CustomersService = class CustomersService {
    async findAll(opts) {
        const { page = 1, limit = 20, q } = opts;
        const where = {};
        if (q) {
            where.OR = [
                { full_name: { contains: q, mode: 'insensitive' } },
                { email: { contains: q, mode: 'insensitive' } },
                { phone: { contains: q, mode: 'insensitive' } },
                { company_name: { contains: q, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            database_1.prisma.customers.findMany({
                where,
                select: {
                    id: true, email: true, phone: true, full_name: true, company_name: true,
                    tax_number: true, total_orders: true, total_spent: true,
                    loyalty_points: true, is_active: true, created_at: true,
                },
                orderBy: { created_at: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            database_1.prisma.customers.count({ where }),
        ]);
        return {
            data: items.map((c) => ({
                id: c.id,
                email: c.email,
                phone: c.phone,
                fullName: c.full_name,
                companyName: c.company_name,
                taxNumber: c.tax_number,
                totalOrders: c.total_orders ?? 0,
                totalSpent: Number(c.total_spent ?? 0),
                loyaltyPoints: c.loyalty_points ?? 0,
                isActive: c.is_active,
                createdAt: c.created_at,
            })),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async create(data) {
        const existing = await database_1.prisma.customers.findFirst({
            where: { email: data.email }
        });
        if (existing)
            throw new common_1.ConflictException('Email khách hàng đã tồn tại');
        const password_hash = data.password ? await bcrypt.hash(data.password, 10) : null;
        const customer = await database_1.prisma.customers.create({
            data: {
                email: data.email,
                phone: data.phone ?? null,
                full_name: data.fullName,
                company_name: data.companyName ?? null,
                tax_number: data.taxNumber ?? null,
                is_active: true,
                ...(password_hash && { password_hash }),
            },
        });
        return {
            id: customer.id,
            email: customer.email,
            phone: customer.phone,
            fullName: customer.full_name,
            companyName: customer.company_name,
            isActive: customer.is_active,
            createdAt: customer.created_at,
        };
    }
    async toggleActive(id) {
        const customer = await database_1.prisma.customers.findUnique({ where: { id } });
        if (!customer)
            throw new common_1.NotFoundException('Khách hàng không tồn tại');
        const updated = await database_1.prisma.customers.update({
            where: { id },
            data: { is_active: !customer.is_active },
        });
        return {
            id: updated.id,
            isActive: updated.is_active,
            fullName: updated.full_name,
            email: updated.email,
        };
    }
    async updateCustomer(id, data) {
        const customer = await database_1.prisma.customers.findUnique({ where: { id } });
        if (!customer)
            throw new common_1.NotFoundException('Khách hàng không tồn tại');
        if (data.email && data.email !== customer.email) {
            const dup = await database_1.prisma.customers.findFirst({ where: { email: data.email } });
            if (dup)
                throw new common_1.ConflictException('Email đã được sử dụng');
        }
        const updated = await database_1.prisma.customers.update({
            where: { id },
            data: {
                ...(data.email !== undefined && { email: data.email }),
                ...(data.phone !== undefined && { phone: data.phone || null }),
                ...(data.fullName !== undefined && { full_name: data.fullName }),
                ...(data.companyName !== undefined && { company_name: data.companyName || null }),
                ...(data.taxNumber !== undefined && { tax_number: data.taxNumber || null }),
            },
        });
        return {
            id: updated.id, email: updated.email, phone: updated.phone,
            fullName: updated.full_name, companyName: updated.company_name,
            taxNumber: updated.tax_number, isActive: updated.is_active,
            createdAt: updated.created_at,
        };
    }
    async getProfile(id) {
        const c = await database_1.prisma.customers.findUnique({
            where: { id },
            select: {
                id: true, email: true, phone: true, full_name: true, company_name: true,
                tax_number: true, avatar_url: true, total_orders: true, total_spent: true,
                loyalty_points: true, is_active: true, created_at: true,
            },
        });
        if (!c)
            throw new common_1.NotFoundException('Không tìm thấy tài khoản');
        return {
            id: c.id, email: c.email, phone: c.phone, fullName: c.full_name,
            companyName: c.company_name, taxNumber: c.tax_number, avatarUrl: c.avatar_url,
            totalOrders: c.total_orders ?? 0, totalSpent: Number(c.total_spent ?? 0),
            loyaltyPoints: c.loyalty_points ?? 0, isActive: c.is_active, createdAt: c.created_at,
        };
    }
    async updateProfile(id, data) {
        const c = await database_1.prisma.customers.findUnique({ where: { id } });
        if (!c)
            throw new common_1.NotFoundException('Không tìm thấy tài khoản');
        if (data.phone && data.phone !== c.phone) {
            const dup = await database_1.prisma.customers.findFirst({ where: { phone: data.phone } });
            if (dup)
                throw new common_1.ConflictException('Số điện thoại đã được sử dụng');
        }
        const updated = await database_1.prisma.customers.update({
            where: { id },
            data: {
                ...(data.fullName !== undefined && { full_name: data.fullName }),
                ...(data.phone !== undefined && { phone: data.phone || null }),
                ...(data.companyName !== undefined && { company_name: data.companyName || null }),
                ...(data.taxNumber !== undefined && { tax_number: data.taxNumber || null }),
                updated_at: new Date(),
            },
        });
        return {
            id: updated.id, email: updated.email, phone: updated.phone,
            fullName: updated.full_name, companyName: updated.company_name,
            taxNumber: updated.tax_number, isActive: updated.is_active,
        };
    }
    async changeMyPassword(id, currentPassword, newPassword) {
        const customer = await database_1.prisma.customers.findUnique({ where: { id } });
        if (!customer)
            throw new common_1.NotFoundException('Không tìm thấy tài khoản');
        const isMatch = await bcrypt.compare(currentPassword, customer.password_hash ?? '');
        if (!isMatch)
            throw new common_1.BadRequestException('Mật khẩu hiện tại không đúng');
        const password_hash = await bcrypt.hash(newPassword, 10);
        await database_1.prisma.customers.update({ where: { id }, data: { password_hash } });
        return { success: true };
    }
    async adminChangePassword(id, newPassword) {
        const customer = await database_1.prisma.customers.findUnique({ where: { id } });
        if (!customer)
            throw new common_1.NotFoundException('Khách hàng không tồn tại');
        if (!newPassword || newPassword.length < 8)
            throw new common_1.BadRequestException('Mật khẩu phải có ít nhất 8 ký tự');
        const password_hash = await bcrypt.hash(newPassword, 10);
        await database_1.prisma.customers.update({ where: { id }, data: { password_hash } });
        return { success: true };
    }
    async deleteCustomer(id) {
        const customer = await database_1.prisma.customers.findUnique({ where: { id } });
        if (!customer)
            throw new common_1.NotFoundException('Khách hàng không tồn tại');
        const orderCount = await database_1.prisma.orders.count({ where: { customer_id: id } });
        if (orderCount > 0)
            throw new common_1.BadRequestException(`Không thể xóa: khách hàng có ${orderCount} đơn hàng. Hãy vô hiệu hóa thay vì xóa.`);
        await database_1.prisma.customers.delete({ where: { id } });
        return { success: true };
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)()
], CustomersService);
//# sourceMappingURL=customers.service.js.map