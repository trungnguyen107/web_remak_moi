import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Delete,
  Param,
  Query,
  Body,
  ParseIntPipe,
  DefaultValuePipe,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { AdminGuard } from '../auth/admin.guard';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ─── Public routes ─────────────────────────────────────────────────────
  @Get()
  findAll(
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('featured') featured?: string,
  ) {
    return this.productsService.findAll({
      q,
      category,
      page,
      limit: Math.min(limit!, 100),
      featured: featured === 'true',
    });
  }

  @Get('flash-sale')
  flashSale(
    @Query('limit', new DefaultValuePipe(8), ParseIntPipe) limit: number,
  ) {
    return this.productsService.findFlashSale(limit);
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    const product = await this.productsService.findBySlug(slug);
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');
    return product;
  }

  // ─── Admin routes (protected) ───────────────────────────────────────────
  @Get('admin/list')
  @UseGuards(AdminGuard)
  adminList(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('q') q?: string,
  ) {
    return this.productsService.adminFindAll({ page, limit, q });
  }

  @Get('admin/detail/:id')
  @UseGuards(AdminGuard)
  adminFindOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.adminFindById(id);
  }

  @Get('admin/variant/:id')
  @UseGuards(AdminGuard)
  adminFindVariant(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.adminFindVariantById(id);
  }

  @Patch('admin/:id')
  @UseGuards(AdminGuard)
  adminUpdate(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.productsService.adminUpdate(id, body);
  }

  @Patch('admin/variant/:id')
  @UseGuards(AdminGuard)
  adminUpdateVariant(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.productsService.adminUpdateVariant(id, body);
  }

  @Post('admin/:id/variants')
  @UseGuards(AdminGuard)
  adminAddVariant(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.productsService.adminAddVariant(id, body);
  }

  @Delete('admin/variants/:variantId')
  @UseGuards(AdminGuard)
  adminDeleteVariant(@Param('variantId', ParseIntPipe) variantId: number) {
    return this.productsService.adminDeleteVariant(variantId);
  }

  @Put('admin/:id/images')
  @UseGuards(AdminGuard)
  adminUpdateImages(
    @Param('id', ParseIntPipe) id: number,
    @Body('images') images: string[],
  ) {
    return this.productsService.adminUpdateImages(id, images);
  }

  @Post('admin/create')
  @UseGuards(AdminGuard)
  adminCreate(@Body() body: any) {
    return this.productsService.adminCreate(body);
  }

  @Delete('admin/:id')
  @UseGuards(AdminGuard)
  adminDelete(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.adminDelete(id);
  }

  @Get('admin/erp-sync/:itemCode')
  @UseGuards(AdminGuard)
  erpSync(@Param('itemCode') itemCode: string) {
    return this.productsService.erpSync(itemCode);
  }
}
