import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('customers')
@UseGuards(JwtGuard)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get('admin/list')
  adminList(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('q') q?: string,
  ) {
    return this.customersService.findAll({ page, limit, q });
  }

  @Post('admin/create')
  adminCreate(@Body() body: {
    email: string;
    phone?: string;
    fullName: string;
    companyName?: string;
    taxNumber?: string;
  }) {
    return this.customersService.create(body);
  }

  @Patch('admin/:id')
  updateCustomer(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { email?: string; phone?: string; fullName?: string; companyName?: string; taxNumber?: string },
  ) {
    return this.customersService.updateCustomer(id, body);
  }

  @Patch('admin/:id/toggle')
  toggleActive(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.toggleActive(id);
  }

  @Delete('admin/:id')
  deleteCustomer(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.deleteCustomer(id);
  }
}
