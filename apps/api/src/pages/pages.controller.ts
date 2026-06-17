import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards } from '@nestjs/common';
import { PagesService } from './pages.service';
import { Prisma } from '@prisma/client';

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

  @Post()
  create(@Body() data: Prisma.pagesCreateInput) {
    return this.pagesService.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: Prisma.pagesUpdateInput) {
    return this.pagesService.update(Number(id), data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.pagesService.remove(Number(id));
  }

  @Post(':idOrSlug/builder')
  updatePuckData(@Param('idOrSlug') idOrSlug: string, @Body('data') data: any) {
    return this.pagesService.updatePuckData(idOrSlug, data);
  }
}
