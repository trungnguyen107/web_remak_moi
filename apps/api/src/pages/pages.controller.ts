import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards } from '@nestjs/common';
import { PagesService } from './pages.service';
import { AdminGuard } from '../auth/admin.guard';

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get()
  findAll() {
    return this.pagesService.findAll();
  }

  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    if (!isNaN(Number(idOrSlug))) {
      return this.pagesService.findOne(Number(idOrSlug));
    }
    return this.pagesService.findBySlug(idOrSlug);
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() data: any) {
    return this.pagesService.create(data);
  }

  @UseGuards(AdminGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.pagesService.update(Number(id), data);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.pagesService.remove(Number(id));
  }

  @UseGuards(AdminGuard)
  @Post(':idOrSlug/builder')
  updatePuckData(@Param('idOrSlug') idOrSlug: string, @Body('data') data: any) {
    return this.pagesService.updatePuckData(idOrSlug, data);
  }
}
