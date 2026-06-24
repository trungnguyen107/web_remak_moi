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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const database_1 = require("@remak/database");
const bcrypt = __importStar(require("bcryptjs"));
let AuthService = class AuthService {
    jwt;
    constructor(jwt) {
        this.jwt = jwt;
    }
    sign(sub, email, role, ttl, extra = {}) {
        return this.jwt.signAsync({ sub, email, role, ...extra }, { expiresIn: ttl });
    }
    async loginCustomer(email, password) {
        const c = await database_1.prisma.customers.findUnique({ where: { email } });
        if (!c || !c.is_active)
            throw new common_1.UnauthorizedException('Email hoặc mật khẩu không đúng');
        if (!c.password_hash)
            throw new common_1.UnauthorizedException('Tài khoản chưa thiết lập mật khẩu');
        const ok = await bcrypt.compare(password, c.password_hash);
        if (!ok)
            throw new common_1.UnauthorizedException('Email hoặc mật khẩu không đúng');
        const token = await this.sign(c.id, c.email, 'customer', '7d', { fullName: c.full_name, phone: c.phone ?? '' });
        return {
            token,
            access_token: token,
            user: { id: c.id, email: c.email, fullName: c.full_name, phone: c.phone, role: 'customer' },
        };
    }
    async registerCustomer(data) {
        const existing = await database_1.prisma.customers.findUnique({ where: { email: data.email } });
        if (existing?.password_hash)
            throw new common_1.ConflictException('Email này đã được đăng ký');
        const hash = await bcrypt.hash(data.password, 10);
        let customer;
        try {
            if (existing) {
                customer = await database_1.prisma.customers.update({
                    where: { id: existing.id },
                    data: {
                        password_hash: hash,
                        full_name: data.fullName,
                        phone: data.phone ?? existing.phone,
                        ...(data.companyName && { company_name: data.companyName }),
                        ...(data.taxNumber && { tax_number: data.taxNumber }),
                        is_active: true
                    },
                });
            }
            else {
                customer = await database_1.prisma.customers.create({
                    data: {
                        email: data.email,
                        password_hash: hash,
                        full_name: data.fullName,
                        phone: data.phone ?? null,
                        company_name: data.companyName ?? null,
                        tax_number: data.taxNumber ?? null,
                        is_active: true
                    },
                });
            }
        }
        catch (e) {
            if (e?.code === 'P2002') {
                const field = e?.meta?.target?.[0];
                if (field === 'phone')
                    throw new common_1.BadRequestException('Số điện thoại này đã được sử dụng.');
                throw new common_1.BadRequestException(`${field} đã tồn tại.`);
            }
            throw e;
        }
        const token = await this.sign(customer.id, customer.email, 'customer', '7d', { fullName: customer.full_name, phone: customer.phone ?? '' });
        return {
            token,
            access_token: token,
            user: { id: customer.id, email: customer.email, fullName: customer.full_name, phone: customer.phone, role: 'customer' },
        };
    }
    async loginAdmin(email, password) {
        const u = await database_1.prisma.users.findUnique({ where: { email }, include: { roles: true } });
        if (!u || !u.is_active)
            throw new common_1.UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khóa');
        const ok = await bcrypt.compare(password, u.password_hash);
        if (!ok)
            throw new common_1.UnauthorizedException('Sai mật khẩu');
        await database_1.prisma.users.update({ where: { id: u.id }, data: { last_login_at: new Date() } });
        const role = u.roles?.code ?? 'admin';
        const token = await this.sign(u.id, u.email, role, '1d');
        return {
            token,
            access_token: token,
            user: { id: u.id, email: u.email, fullName: u.full_name, role, roleName: u.roles?.name ?? 'Admin' },
        };
    }
    async verifyToken(token) {
        try {
            return await this.jwt.verifyAsync(token);
        }
        catch {
            throw new common_1.UnauthorizedException('Token không hợp lệ hoặc đã hết hạn');
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map