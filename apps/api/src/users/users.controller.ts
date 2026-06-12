import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, UseGuards, ParseIntPipe, HttpCode, HttpStatus
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AdminGuard } from '../auth/admin.guard';

@Controller('users')
@UseGuards(AdminGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('admin/list')
  adminList() {
    return this.usersService.findAll();
  }

  @Post('admin/create')
  adminCreate(@Body() body: {
    username: string;
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }) {
    return this.usersService.create(body);
  }

  @Patch('admin/:id')
  adminUpdate(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: {
      fullName?: string;
      email?: string;
      phone?: string;
      password?: string;
      isActive?: boolean;
    }
  ) {
    return this.usersService.update(id, body);
  }

  @Delete('admin/:id')
  @HttpCode(HttpStatus.OK)
  adminDelete(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }

  @Patch('admin/:id/toggle')
  toggleActive(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.toggleActive(id);
  }
}
