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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
const bcrypt = __importStar(require("bcryptjs"));
let UsersService = class UsersService {
    async findAll() {
        const users = await database_1.prisma.users.findMany({
            select: {
                id: true, username: true, email: true,
                full_name: true, avatar_url: true, phone: true,
                is_active: true, created_at: true,
                roles: { select: { name: true, code: true } }
            },
            orderBy: { created_at: 'desc' }
        });
        return users.map((u) => ({
            id: u.id,
            username: u.username,
            email: u.email,
            fullName: u.full_name,
            avatarUrl: u.avatar_url,
            phone: u.phone,
            isActive: u.is_active,
            createdAt: u.created_at,
            role: u.roles?.name || 'Quản trị viên',
            roleCode: u.roles?.code || 'admin',
        }));
    }
    async create(data) {
        const existing = await database_1.prisma.users.findFirst({
            where: { OR: [{ email: data.email }, { username: data.username }] }
        });
        if (existing)
            throw new common_1.ConflictException('Email hoặc tên đăng nhập đã tồn tại');
        const role = await database_1.prisma.roles.upsert({
            where: { code: 'admin' },
            update: {},
            create: { code: 'admin', name: 'Quản trị viên' },
        });
        const password_hash = await bcrypt.hash(data.password, 10);
        const user = await database_1.prisma.users.create({
            data: {
                username: data.username,
                email: data.email,
                password_hash,
                full_name: data.fullName,
                phone: data.phone ?? null,
                role_id: role.id,
                is_active: true,
            },
            select: {
                id: true, username: true, email: true,
                full_name: true, phone: true, is_active: true, created_at: true,
                roles: { select: { name: true, code: true } }
            }
        });
        return {
            id: user.id,
            username: user.username,
            email: user.email,
            fullName: user.full_name,
            phone: user.phone,
            isActive: user.is_active,
            createdAt: user.created_at,
            role: user.roles?.name || 'Quản trị viên',
        };
    }
    async update(id, data) {
        const user = await database_1.prisma.users.findUnique({ where: { id } });
        if (!user)
            throw new common_1.NotFoundException('Người dùng không tồn tại');
        if (data.email && data.email !== user.email) {
            const emailExists = await database_1.prisma.users.findFirst({
                where: { email: data.email, id: { not: id } }
            });
            if (emailExists)
                throw new common_1.ConflictException('Email đã được sử dụng bởi tài khoản khác');
        }
        const updateData = {
            ...(data.fullName !== undefined && { full_name: data.fullName }),
            ...(data.email !== undefined && { email: data.email }),
            ...(data.phone !== undefined && { phone: data.phone || null }),
            ...(data.isActive !== undefined && { is_active: data.isActive }),
            updated_at: new Date(),
        };
        if (data.password && data.password.length >= 6) {
            updateData.password_hash = await bcrypt.hash(data.password, 10);
        }
        const updated = await database_1.prisma.users.update({
            where: { id },
            data: updateData,
            select: {
                id: true, username: true, email: true,
                full_name: true, phone: true, is_active: true, created_at: true,
                roles: { select: { name: true, code: true } }
            }
        });
        return {
            id: updated.id,
            username: updated.username,
            email: updated.email,
            fullName: updated.full_name,
            phone: updated.phone,
            isActive: updated.is_active,
            createdAt: updated.created_at,
            role: updated.roles?.name || 'Quản trị viên',
        };
    }
    async remove(id) {
        const user = await database_1.prisma.users.findUnique({ where: { id } });
        if (!user)
            throw new common_1.NotFoundException('Người dùng không tồn tại');
        await database_1.prisma.users.delete({ where: { id } });
        return { success: true };
    }
    async toggleActive(id) {
        const user = await database_1.prisma.users.findUnique({ where: { id } });
        if (!user)
            throw new common_1.NotFoundException('Người dùng không tồn tại');
        const updated = await database_1.prisma.users.update({
            where: { id },
            data: { is_active: !user.is_active }
        });
        return { isActive: updated.is_active };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)()
], UsersService);
//# sourceMappingURL=users.service.js.map