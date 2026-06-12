import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { CartService, CartItemDto } from './cart.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('cart')
@UseGuards(JwtGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  private assertCustomer(req: any): number {
    if (req.user?.role !== 'customer') {
      throw new ForbiddenException('Chỉ khách hàng mới có thể truy cập giỏ hàng');
    }
    return Number(req.user.sub);
  }

  @Get()
  async getCart(@Req() req: any): Promise<CartItemDto[]> {
    const customerId = this.assertCustomer(req);
    return this.cartService.getCart(customerId);
  }

  @Post('items')
  async addItem(
    @Req() req: any,
    @Body() body: { productId: number; quantity: number; unitPrice?: number },
  ): Promise<CartItemDto[]> {
    const customerId = this.assertCustomer(req);
    await this.cartService.upsertItem(
      customerId,
      body.productId,
      body.quantity,
      body.unitPrice ?? 0,
    );
    return this.cartService.getCart(customerId);
  }

  @Patch('items/:productId')
  async updateItem(
    @Req() req: any,
    @Param('productId') productId: string,
    @Body() body: { quantity: number },
  ): Promise<CartItemDto[]> {
    const customerId = this.assertCustomer(req);
    await this.cartService.updateItem(customerId, parseInt(productId, 10), body.quantity);
    return this.cartService.getCart(customerId);
  }

  @Delete('items/:productId')
  async removeItem(
    @Req() req: any,
    @Param('productId') productId: string,
  ): Promise<CartItemDto[]> {
    const customerId = this.assertCustomer(req);
    await this.cartService.removeItem(customerId, parseInt(productId, 10));
    return this.cartService.getCart(customerId);
  }

  @Delete()
  async clearCart(@Req() req: any): Promise<{ message: string }> {
    const customerId = this.assertCustomer(req);
    await this.cartService.clearCart(customerId);
    return { message: 'Giỏ hàng đã được xóa' };
  }

  @Post('merge')
  async mergeCart(
    @Req() req: any,
    @Body() body: { items: CartItemDto[] },
  ): Promise<CartItemDto[]> {
    const customerId = this.assertCustomer(req);
    return this.cartService.mergeCart(customerId, body.items);
  }
}
