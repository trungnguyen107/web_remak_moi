import {
  Controller, Get, Post, Delete, Param, Req,
  UseGuards, ParseIntPipe, ForbiddenException,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('wishlist')
@UseGuards(JwtGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  private customerId(req: any): number {
    if (req.user?.role !== 'customer') throw new ForbiddenException('Chỉ dành cho khách hàng');
    return Number(req.user.sub);
  }

  @Get()
  getWishlist(@Req() req: any) {
    return this.wishlistService.getWishlist(this.customerId(req));
  }

  @Post(':productId')
  addToWishlist(@Param('productId', ParseIntPipe) productId: number, @Req() req: any) {
    return this.wishlistService.addToWishlist(this.customerId(req), productId);
  }

  @Delete(':productId')
  removeFromWishlist(@Param('productId', ParseIntPipe) productId: number, @Req() req: any) {
    return this.wishlistService.removeFromWishlist(this.customerId(req), productId);
  }

  @Get('check/:productId')
  checkWishlist(@Param('productId', ParseIntPipe) productId: number, @Req() req: any) {
    return this.wishlistService.isInWishlist(this.customerId(req), productId);
  }
}
