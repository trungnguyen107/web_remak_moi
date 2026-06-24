import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { prisma } from '@remak/database';
import * as bcrypt from 'bcryptjs';

// NOTE: Refresh tokens / brute-force / email-verify sẽ kích hoạt sau khi
// chạy db/migrations/auth_tables.sql và npx prisma generate

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  private sign(sub: number, email: string, role: string, ttl: string, extra: Record<string, any> = {}) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return this.jwt.signAsync({ sub, email, role, ...extra }, { expiresIn: ttl as any });
  }

  // ── customer ──────────────────────────────────────────────────────────

  async loginCustomer(email: string, password: string) {
    const c = await prisma.customers.findUnique({ where: { email } });
    if (!c || !c.is_active) throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    if (!c.password_hash) throw new UnauthorizedException('Tài khoản chưa thiết lập mật khẩu');

    const ok = await bcrypt.compare(password, c.password_hash);
    if (!ok) throw new UnauthorizedException('Email hoặc mật khẩu không đúng');

    const token = await this.sign(c.id, c.email, 'customer', '7d', { fullName: c.full_name, phone: c.phone ?? '' });
    return {
      token,               // backward-compat với actions/auth.ts hiện tại
      access_token: token, // format mới
      user: { id: c.id, email: c.email, fullName: c.full_name, phone: c.phone, role: 'customer' },
    };
  }

  async registerCustomer(data: { email: string; password: string; fullName: string; phone?: string; companyName?: string; taxNumber?: string }) {
    const existing = await prisma.customers.findUnique({ where: { email: data.email } });
    if (existing?.password_hash) throw new ConflictException('Email này đã được đăng ký');

    const hash = await bcrypt.hash(data.password, 10);
    let customer;

    try {
      if (existing) {
        customer = await prisma.customers.update({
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
      } else {
        customer = await prisma.customers.create({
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
    } catch (e: any) {
      if (e?.code === 'P2002') {
        const field = e?.meta?.target?.[0];
        if (field === 'phone') throw new BadRequestException('Số điện thoại này đã được sử dụng.');
        throw new BadRequestException(`${field} đã tồn tại.`);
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

  // ── admin ─────────────────────────────────────────────────────────────

  async loginAdmin(email: string, password: string) {
    const u = await prisma.users.findUnique({ where: { email }, include: { roles: true } });
    if (!u || !u.is_active) throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khóa');

    const ok = await bcrypt.compare(password, u.password_hash);
    if (!ok) throw new UnauthorizedException('Sai mật khẩu');

    await prisma.users.update({ where: { id: u.id }, data: { last_login_at: new Date() } });

    const role = u.roles?.code ?? 'admin';
    const token = await this.sign(u.id, u.email, role, '1d');
    return {
      token,
      access_token: token,
      user: { id: u.id, email: u.email, fullName: u.full_name, role, roleName: u.roles?.name ?? 'Admin' },
    };
  }

  // ── token verify (dùng bởi JwtGuard) ──────────────────────────────────

  async verifyToken(token: string) {
    try {
      return await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn');
    }
  }
}
