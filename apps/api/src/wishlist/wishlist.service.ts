import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { prisma } from '@remak/database';

@Injectable()
export class WishlistService {
  async getWishlist(customerId: number) {
    const items = await prisma.customer_wishlist.findMany({
      where: { customer_id: customerId },
      include: {
        products: {
          select: {
            id: true, name: true, slug: true, price: true,
            images: true, stock_status: true, stock_quantity: true,
            categories: { select: { name: true } },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return items.map((w: any) => ({
      id: w.id,
      addedAt: w.created_at,
      product: {
        id: w.products.id,
        name: w.products.name,
        slug: w.products.slug,
        price: w.products.price ? Number(w.products.price) : null,
        images: w.products.images,
        inStock: (w.products.stock_quantity ?? 0) > 0 || w.products.stock_status === 'in_stock',
        category: w.products.categories?.name ?? null,
      },
    }));
  }

  async addToWishlist(customerId: number, productId: number) {
    const product = await prisma.products.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');

    const existing = await prisma.customer_wishlist.findFirst({
      where: { customer_id: customerId, product_id: productId },
    });
    if (existing) throw new ConflictException('Sản phẩm đã có trong danh sách yêu thích');

    const item = await prisma.customer_wishlist.create({
      data: { customer_id: customerId, product_id: productId },
    });
    return { success: true, id: item.id };
  }

  async removeFromWishlist(customerId: number, productId: number) {
    await prisma.customer_wishlist.deleteMany({
      where: { customer_id: customerId, product_id: productId },
    });
    return { success: true };
  }

  async isInWishlist(customerId: number, productId: number) {
    const item = await prisma.customer_wishlist.findFirst({
      where: { customer_id: customerId, product_id: productId },
    });
    return { inWishlist: !!item };
  }
}
