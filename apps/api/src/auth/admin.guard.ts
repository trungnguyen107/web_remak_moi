import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

const ADMIN_ROLES = new Set(['super_admin', 'admin', 'manager', 'sales', 'content']);

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const auth = req.headers['authorization'];
    if (!auth?.startsWith('Bearer ')) throw new UnauthorizedException('Thiếu token xác thực');

    try {
      const payload = await this.jwt.verifyAsync(auth.slice(7));
      if (payload.role === 'customer') throw new ForbiddenException('Chỉ admin mới có quyền truy cập');
      if (!ADMIN_ROLES.has(payload.role)) throw new ForbiddenException('Role không đủ quyền');
      (req as any).user = payload;
      return true;
    } catch (e: any) {
      if (e.status) throw e;
      throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn');
    }
  }
}
