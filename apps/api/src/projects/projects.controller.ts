import {
  Controller, Get, Post, Patch, Delete, Param, Query, Body,
  ParseIntPipe, DefaultValuePipe, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { AdminGuard } from '../auth/admin.guard';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get('admin/list')
  @UseGuards(AdminGuard)
  adminList(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('status') status?: string,
    @Query('q') q?: string,
  ) {
    return this.projectsService.adminFindAll({ page, limit, status, q });
  }

  @Get('admin/:id')
  @UseGuards(AdminGuard)
  adminFindOne(@Param('id', ParseIntPipe) id: number) {
    return this.projectsService.adminFindById(id);
  }

  @Get('categories')
  findCategories() {
    return this.projectsService.findCategories();
  }

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(12), ParseIntPipe) limit?: number,
    @Query('q') q?: string,
  ) {
    return this.projectsService.findAll({ page, limit, category, q });
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.projectsService.findBySlug(slug);
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  adminCreate(@Body() body: any) {
    return this.projectsService.adminCreate(body);
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  adminUpdate(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.projectsService.adminUpdate(id, body);
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  adminDelete(@Param('id', ParseIntPipe) id: number) {
    return this.projectsService.adminDelete(id);
  }
}
