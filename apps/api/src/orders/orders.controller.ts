import { Controller, Post, Get, Patch, Put, Delete, Body, Param, Req, UseGuards, ForbiddenException } from '@nestjs/common';
import { OrdersService, CheckoutDto } from './orders.service';
import { JwtService } from '@nestjs/jwt';
import { JwtGuard } from '../auth/jwt.guard';
import type { Request } from 'express';

const ADMIN_ROLES = ['admin', 'super_admin', 'manager', 'sales'];

function extractPayload(req: Request, jwtService: JwtService): any | null {
  const auth = req.headers['authorization'];
  if (!auth?.startsWith('Bearer ')) return null;
  try { return jwtService.verify(auth.slice(7)); } catch { return null; }
}

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly jwtService: JwtService,
  ) {}

  // ── Checkout (guest + customer) ──────────────────────────────────────────
  @Post('checkout')
  async checkout(@Body() body: any, @Req() req: Request) {
    const payload = extractPayload(req, this.jwtService);
    const userId = payload?.role === 'customer' ? Number(payload.sub) : undefined;
    return this.ordersService.checkout(body, userId);
  }

  // ── Admin: list all orders ────────────────────────────────────────────────
  @UseGuards(JwtGuard)
  @Get()
  async getOrders(@Req() req: Request) {
    const payload = extractPayload(req, this.jwtService);
    if (!payload || !ADMIN_ROLES.includes(payload.role)) {
      throw new ForbiddenException('Không có quyền truy cập');
    }
    return this.ordersService.getOrders();
  }

  // ── Customer: own orders ──────────────────────────────────────────────────
  @UseGuards(JwtGuard)
  @Get('customer/:email')
  async getOrdersByEmail(@Param('email') email: string, @Req() req: Request) {
    const payload = extractPayload(req, this.jwtService);
    // customer can only see own orders; admin can see any
    if (payload?.role === 'customer' && payload.email !== email) {
      throw new ForbiddenException('Không có quyền xem đơn của người khác');
    }
    return this.ordersService.getOrdersByEmail(email);
  }

  // ── Get one order ─────────────────────────────────────────────────────────
  @UseGuards(JwtGuard)
  @Get(':id')
  async getOrderById(@Param('id') id: string, @Req() req: Request) {
    const payload = extractPayload(req, this.jwtService);
    const order = await this.ordersService.getOrderById(parseInt(id, 10));
    // customer can only see own order
    if (payload?.role === 'customer' && order?.customer_email !== payload.email) {
      throw new ForbiddenException('Không có quyền');
    }
    return order;
  }

  // ── Admin: update status ─────────────────────────────────────────────────
  @UseGuards(JwtGuard)
  @Patch(':id/status')
  async updateOrderStatus(@Param('id') id: string, @Body() body: { status: string }, @Req() req: Request) {
    const payload = extractPayload(req, this.jwtService);
    if (!payload || !ADMIN_ROLES.includes(payload.role)) {
      throw new ForbiddenException('Không có quyền');
    }
    return this.ordersService.updateOrderStatus(parseInt(id, 10), body.status);
  }

  // ── Admin: update details ────────────────────────────────────────────────
  @UseGuards(JwtGuard)
  @Put(':id')
  async updateOrderDetails(@Param('id') id: string, @Body() body: any, @Req() req: Request) {
    const payload = extractPayload(req, this.jwtService);
    if (!payload || !ADMIN_ROLES.includes(payload.role)) {
      throw new ForbiddenException('Không có quyền');
    }
    return this.ordersService.updateOrderDetails(parseInt(id, 10), body);
  }

  // ── Admin: delete order ───────────────────────────────────────────────────
  @UseGuards(JwtGuard)
  @Delete(':id')
  async deleteOrder(@Param('id') id: string, @Req() req: Request) {
    const payload = extractPayload(req, this.jwtService);
    if (!payload || !ADMIN_ROLES.includes(payload.role)) {
      throw new ForbiddenException('Không có quyền');
    }
    return this.ordersService.deleteOrder(parseInt(id, 10));
  }

  // ── Customer: cancel own order ────────────────────────────────────────────
  @UseGuards(JwtGuard)
  @Patch(':id/cancel')
  async cancelByCustomer(@Param('id') id: string, @Req() req: Request) {
    const payload = extractPayload(req, this.jwtService);
    if (!payload?.email) throw new ForbiddenException('Unauthorized');
    return this.ordersService.cancelByCustomer(parseInt(id, 10), payload.email);
  }
}
