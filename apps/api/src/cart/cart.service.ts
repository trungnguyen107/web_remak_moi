import { Injectable } from '@nestjs/common';
import { prisma } from '@remak/database';
import { Decimal } from '@prisma/client/runtime/library';

export interface CartItemDto {
  id: string;
  name: string;
  price: number | 'Liên hệ';
  image: string;
  quantity: number;
}

function extractFirstImageUrl(images: unknown): string {
  if (!images) return '';
  if (Array.isArray(images)) {
    const first = images[0];
    if (!first) return '';
    if (typeof first === 'string') return first;
    if (typeof first === 'object' && first !== null && 'url' in first) {
      return String((first as { url: unknown }).url);
    }
    return '';
  }
  if (typeof images === 'string') return images;
  return '';
}

@Injectable()
export class CartService {
  async getCart(customerId: number): Promise<CartItemDto[]> {
    const cart = await prisma.shopping_carts.findFirst({
      where: { customer_id: customerId },
      include: {
        cart_items: {
          include: {
            products: {
              select: { id: true, name: true, price: true, images: true },
            },
          },
        },
      },
    });

    if (!cart) return [];

    type CartItemWithProduct = (typeof cart.cart_items)[number];
    return cart.cart_items.map((item: CartItemWithProduct) => {
      const product = item.products;
      const priceVal = product?.price;
      const price: number | 'Liên hệ' =
        priceVal != null ? Number(priceVal) : 'Liên hệ';

      return {
        id: String(item.product_id),
        name: product?.name ?? '',
        price,
        image: extractFirstImageUrl(product?.images),
        quantity: item.quantity,
      };
    });
  }

  async ensureCart(customerId: number) {
    const existing = await prisma.shopping_carts.findFirst({
      where: { customer_id: customerId },
    });
    if (existing) return existing;

    return prisma.shopping_carts.create({
      data: { customer_id: customerId },
    });
  }

  async upsertItem(
    customerId: number,
    productId: number,
    quantity: number,
    unitPrice: number,
  ): Promise<void> {
    const cart = await this.ensureCart(customerId);

    const existing = await prisma.cart_items.findFirst({
      where: { cart_id: cart.id, product_id: productId },
    });

    if (existing) {
      const newQty = existing.quantity + quantity;
      await prisma.cart_items.update({
        where: { id: existing.id },
        data: {
          quantity: newQty,
          line_total: new Decimal(unitPrice * newQty),
        },
      });
    } else {
      await prisma.cart_items.create({
        data: {
          cart_id: cart.id,
          product_id: productId,
          quantity,
          unit_price: new Decimal(unitPrice),
          line_total: new Decimal(unitPrice * quantity),
        },
      });
    }
  }

  async updateItem(
    customerId: number,
    productId: number,
    quantity: number,
  ): Promise<void> {
    const cart = await prisma.shopping_carts.findFirst({
      where: { customer_id: customerId },
    });
    if (!cart) return;

    const item = await prisma.cart_items.findFirst({
      where: { cart_id: cart.id, product_id: productId },
    });
    if (!item) return;

    await prisma.cart_items.update({
      where: { id: item.id },
      data: {
        quantity,
        line_total: new Decimal(Number(item.unit_price) * quantity),
      },
    });
  }

  async removeItem(customerId: number, productId: number): Promise<void> {
    const cart = await prisma.shopping_carts.findFirst({
      where: { customer_id: customerId },
    });
    if (!cart) return;

    await prisma.cart_items.deleteMany({
      where: { cart_id: cart.id, product_id: productId },
    });
  }

  async clearCart(customerId: number): Promise<void> {
    const cart = await prisma.shopping_carts.findFirst({
      where: { customer_id: customerId },
    });
    if (!cart) return;

    await prisma.cart_items.deleteMany({
      where: { cart_id: cart.id },
    });
  }

  async mergeCart(
    customerId: number,
    items: Array<{
      id: string;
      name: string;
      price: number | string;
      image: string;
      quantity: number;
    }>,
  ): Promise<CartItemDto[]> {
    for (const item of items) {
      const productId = parseInt(item.id, 10);
      if (isNaN(productId)) continue;

      const unitPrice =
        typeof item.price === 'number'
          ? item.price
          : parseFloat(String(item.price));

      const resolvedPrice = isNaN(unitPrice) ? 0 : unitPrice;

      await this.upsertItem(customerId, productId, item.quantity, resolvedPrice);
    }

    return this.getCart(customerId);
  }
}
