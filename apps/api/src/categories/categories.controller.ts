import {
  Controller,
  Get, Post, Patch, Delete,
  Param, Query, Body,
  ParseIntPipe, DefaultValuePipe,
  UseGuards,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { AdminGuard } from '../auth/admin.guard';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get('admin/all')
  @UseGuards(AdminGuard)
  adminFindAll() {
    return this.categoriesService.adminFindAll();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.categoriesService.findBySlug(slug);
  }

  @Get(':slug/products')
  findProducts(
    @Param('slug') slug: string,
    @Query('q') q?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
  ) {
    return this.categoriesService.findProducts(slug, { q, page, limit });
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  adminCreate(@Body() body: { name: string; slug: string; type?: string; description?: string }) {
    return this.categoriesService.adminCreate(body);
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  adminUpdate(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { name?: string; slug?: string; description?: string },
  ) {
    return this.categoriesService.adminUpdate(id, body);
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  adminDelete(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.adminDelete(id);
  }
}
