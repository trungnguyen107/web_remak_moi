import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { DiscountsService } from './discounts.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('discounts')
export class DiscountsController {
  constructor(private readonly discountsService: DiscountsService) {}

  @Get('validate/:code')
  validate(@Param('code') code: string) {
    return this.discountsService.validate(code);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('q') q?: string,
  ) {
    return this.discountsService.findAll({ page, limit, q });
  }

  @Post()
  @UseGuards(JwtGuard)
  create(@Body() body: any) {
    return this.discountsService.create(body);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.discountsService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.discountsService.remove(id);
  }
}
