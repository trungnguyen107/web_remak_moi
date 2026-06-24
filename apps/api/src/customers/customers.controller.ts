import { Controller, Get, Post, Patch, Delete, Param, Body, Query, Req, UseGuards, ParseIntPipe, DefaultValuePipe, ForbiddenException } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { JwtGuard } from '../auth/jwt.guard';
import { AdminGuard } from '../auth/admin.guard';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  // ── Customer self-service ─────────────────────────────────────────────────

  @Get('me')
  @UseGuards(JwtGuard)
  getMyProfile(@Req() req: any) {
    if (req.user?.role !== 'customer') throw new ForbiddenException('Chỉ dành cho khách hàng');
    return this.customersService.getProfile(req.user.sub);
  }

  @Patch('me')
  @UseGuards(JwtGuard)
  updateMyProfile(@Req() req: any, @Body() body: { fullName?: string; phone?: string; companyName?: string; taxNumber?: string }) {
    if (req.user?.role !== 'customer') throw new ForbiddenException('Chỉ dành cho khách hàng');
    return this.customersService.updateProfile(req.user.sub, body);
  }

  @Patch('me/password')
  @UseGuards(JwtGuard)
  changeMyPassword(@Req() req: any, @Body() body: { currentPassword: string; newPassword: string }) {
    if (req.user?.role !== 'customer') throw new ForbiddenException('Chỉ dành cho khách hàng');
    return this.customersService.changeMyPassword(req.user.sub, body.currentPassword, body.newPassword);
  }

  // ── Admin CRUD ────────────────────────────────────────────────────────────

  @Get('admin/list')
  @UseGuards(AdminGuard)
  adminList(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('q') q?: string,
  ) {
    return this.customersService.findAll({ page, limit, q });
  }

  @Post('admin/create')
  @UseGuards(AdminGuard)
  adminCreate(@Body() body: {
    email: string; phone?: string; fullName: string; companyName?: string; taxNumber?: string; password?: string;
  }) {
    return this.customersService.create(body);
  }

  @Patch('admin/:id/password')
  @UseGuards(AdminGuard)
  adminChangePassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { password: string },
  ) {
    return this.customersService.adminChangePassword(id, body.password);
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  updateCustomer(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { email?: string; phone?: string; fullName?: string; companyName?: string; taxNumber?: string },
  ) {
    return this.customersService.updateCustomer(id, body);
  }

  @Patch('admin/:id/toggle')
  @UseGuards(AdminGuard)
  toggleActive(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.toggleActive(id);
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  deleteCustomer(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.deleteCustomer(id);
  }
}
