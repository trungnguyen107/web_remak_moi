import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  ParseIntPipe,
  DefaultValuePipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { AdminGuard } from '../auth/admin.guard';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  // ─── Public routes ───────────────────────────────────────────────────
  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(12), ParseIntPipe) limit?: number,
  ) {
    return this.articlesService.findAll({ page, limit, category });
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.articlesService.findBySlug(slug);
  }

  // ─── Admin routes (protected) ─────────────────────────────────────────
  @Get('admin/list')
  @UseGuards(AdminGuard)
  adminList(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('status') status?: string,
  ) {
    return this.articlesService.adminFindAll({ page, limit, status });
  }

  @Get('admin/:id')
  @UseGuards(AdminGuard)
  adminFindOne(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.adminFindById(id);
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  adminCreate(@Body() body: any) {
    return this.articlesService.adminCreate(body);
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
