import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  Req,
  ParseIntPipe,
  DefaultValuePipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { Request } from 'express';
import { ArticlesService } from './articles.service';
import { AdminGuard } from '../auth/admin.guard';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  // ─── Admin routes (protected) — must be before :slug wildcard ────────
  @Get('admin/list')
  @UseGuards(AdminGuard)
  adminList(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('status') status?: string,
    @Query('q') q?: string,
  ) {
    return this.articlesService.adminFindAll({ page, limit, status, q });
  }

  @Get('admin/:id')
  @UseGuards(AdminGuard)
  adminFindOne(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.adminFindById(id);
  }

  // ─── Public routes ───────────────────────────────────────────────────
  @Get('categories')
  findCategories() {
    return this.articlesService.findCategories();
  }

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(12), ParseIntPipe) limit?: number,
    @Query('q') q?: string,
  ) {
    return this.articlesService.findAll({ page, limit, category, q });
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.articlesService.findBySlug(slug);
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  adminCreate(@Body() body: any, @Req() req: Request) {
    return this.articlesService.adminCreate({ ...body, authorId: (req as any).user?.sub });
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  adminUpdate(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.articlesService.adminUpdate(id, body);
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  adminDelete(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.adminDelete(id);
  }
}
