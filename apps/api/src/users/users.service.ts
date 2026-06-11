import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { prisma } from '@remak/database';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  async findAll() {
    const users = await prisma.users.findMany({
      select: {
        id: true, username: true, email: true,
        full_name: true, avatar_url: true, phone: true,
        is_active: true, created_at: true,
        roles: { select: { name: true, code: true } }
      },
      orderBy: { created_at: 'desc' }
    });

    return users.map((u: any) => ({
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

  async create(data: {
    username: string;
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }) {
    const existing = await prisma.users.findFirst({
      where: { OR: [{ email: data.email }, { username: data.username }] }
    });
    if (existing) throw new ConflictException('Email hoặc tên đăng nhập đã tồn tại');

    const role = await prisma.roles.upsert({
      where: { code: 'admin' },
      update: {},
      create: { code: 'admin', name: 'Quản trị viên' },
    });

    const password_hash = await bcrypt.hash(data.password, 10);

    const user = await prisma.users.create({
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
      role: (user.roles as any)?.name || 'Quản trị viên',
    };
  }

  async update(id: number, data: {
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    isActive?: boolean;
  }) {
    const user = await prisma.users.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Người dùng không tồn tại');

    // Check email uniqueness if changing
    if (data.email && data.email !== user.email) {
      const emailExists = await prisma.users.findFirst({
        where: { email: data.email, id: { not: id } }
      });
      if (emailExists) throw new ConflictException('Email đã được sử dụng bởi tài khoản khác');
    }

    const updateData: any = {
      ...(data.fullName !== undefined && { full_name: data.fullName }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.phone !== undefined && { phone: data.phone || null }),
      ...(data.isActive !== undefined && { is_active: data.isActive }),
      updated_at: new Date(),
    };

    if (data.password && data.password.length >= 6) {
      updateData.password_hash = await bcrypt.hash(data.password, 10);
    }

    const updated = await prisma.users.update({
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
      role: (updated.roles as any)?.name || 'Quản trị viên',
    };
  }

  async remove(id: number) {
    const user = await prisma.users.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Người dùng không tồn tại');
    await prisma.users.delete({ where: { id } });
    return { success: true };
  }

  async toggleActive(id: number) {
    const user = await prisma.users.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Người dùng không tồn tại');
    const updated = await prisma.users.update({
      where: { id },
      data: { is_active: !user.is_active }
    });
    return { isActive: updated.is_active };
  }
}
