import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { prisma } from '@remak/database';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class CustomersService {
  async findAll(opts: { page?: number; limit?: number; q?: string }) {
    const { page = 1, limit = 20, q } = opts;
    const where: any = {};
    if (q) {
      where.OR = [
        { full_name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
        { company_name: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.customers.findMany({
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
      prisma.customers.count({ where }),
    ]);

    return {
      data: items.map((c: any) => ({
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

  async create(data: {
    email: string;
    phone?: string;
    fullName: string;
    companyName?: string;
    taxNumber?: string;
    password?: string;
  }) {
    const existing = await prisma.customers.findFirst({
      where: { email: data.email }
    });
    if (existing) throw new ConflictException('Email khách hàng đã tồn tại');

    const password_hash = data.password ? await bcrypt.hash(data.password, 10) : null;

    const customer = await prisma.customers.create({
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

  async toggleActive(id: number) {
    const customer = await prisma.customers.findUnique({ where: { id } });
    if (!customer) throw new NotFoundException('Khách hàng không tồn tại');
    const updated = await prisma.customers.update({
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

  async updateCustomer(id: number, data: {
    email?: string; phone?: string; fullName?: string;
    companyName?: string; taxNumber?: string;
  }) {
    const customer = await prisma.customers.findUnique({ where: { id } });
    if (!customer) throw new NotFoundException('Khách hàng không tồn tại');

    if (data.email && data.email !== customer.email) {
      const dup = await prisma.customers.findFirst({ where: { email: data.email } });
      if (dup) throw new ConflictException('Email đã được sử dụng');
    }

    const updated = await prisma.customers.update({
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

  async getProfile(id: number) {
    const c = await prisma.customers.findUnique({
      where: { id },
      select: {
        id: true, email: true, phone: true, full_name: true, company_name: true,
        tax_number: true, avatar_url: true, total_orders: true, total_spent: true,
        loyalty_points: true, is_active: true, created_at: true,
      },
    });
    if (!c) throw new NotFoundException('Không tìm thấy tài khoản');
    return {
      id: c.id, email: c.email, phone: c.phone, fullName: c.full_name,
      companyName: c.company_name, taxNumber: c.tax_number, avatarUrl: c.avatar_url,
      totalOrders: c.total_orders ?? 0, totalSpent: Number(c.total_spent ?? 0),
      loyaltyPoints: c.loyalty_points ?? 0, isActive: c.is_active, createdAt: c.created_at,
    };
  }

  async updateProfile(id: number, data: { fullName?: string; phone?: string; companyName?: string; taxNumber?: string }) {
    const c = await prisma.customers.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('Không tìm thấy tài khoản');

    if (data.phone && data.phone !== c.phone) {
      const dup = await prisma.customers.findFirst({ where: { phone: data.phone } });
      if (dup) throw new ConflictException('Số điện thoại đã được sử dụng');
    }

    const updated = await prisma.customers.update({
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

  async changeMyPassword(id: number, currentPassword: string, newPassword: string) {
    const customer = await prisma.customers.findUnique({ where: { id } });
    if (!customer) throw new NotFoundException('Không tìm thấy tài khoản');

    const isMatch = await bcrypt.compare(currentPassword, customer.password_hash ?? '');
    if (!isMatch) throw new BadRequestException('Mật khẩu hiện tại không đúng');

    const password_hash = await bcrypt.hash(newPassword, 10);
    await prisma.customers.update({ where: { id }, data: { password_hash } });
    return { success: true };
  }

  async adminChangePassword(id: number, newPassword: string) {
    const customer = await prisma.customers.findUnique({ where: { id } });
    if (!customer) throw new NotFoundException('Khách hàng không tồn tại');
    if (!newPassword || newPassword.length < 8)
      throw new BadRequestException('Mật khẩu phải có ít nhất 8 ký tự');
    const password_hash = await bcrypt.hash(newPassword, 10);
    await prisma.customers.update({ where: { id }, data: { password_hash } });
    return { success: true };
  }

  async deleteCustomer(id: number) {
    const customer = await prisma.customers.findUnique({ where: { id } });
    if (!customer) throw new NotFoundException('Khách hàng không tồn tại');

    const orderCount = await prisma.orders.count({ where: { customer_id: id } });
    if (orderCount > 0)
      throw new BadRequestException(`Không thể xóa: khách hàng có ${orderCount} đơn hàng. Hãy vô hiệu hóa thay vì xóa.`);

    await prisma.customers.delete({ where: { id } });
    return { success: true };
  }
}
