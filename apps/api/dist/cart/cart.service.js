"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
const library_1 = require("@prisma/client/runtime/library");
function extractFirstImageUrl(images) {
    if (!images)
        return '';
    if (Array.isArray(images)) {
        const first = images[0];
        if (!first)
            return '';
        if (typeof first === 'string')
            return first;
        if (typeof first === 'object' && first !== null && 'url' in first) {
            return String(first.url);
        }
        return '';
    }
    if (typeof images === 'string')
        return images;
    return '';
}
let CartService = class CartService {
    async getCart(customerId) {
        const cart = await database_1.prisma.shopping_carts.findFirst({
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
        if (!cart)
            return [];
        return cart.cart_items.map((item) => {
            const product = item.products;
            const priceVal = product?.price;
            const price = priceVal != null ? Number(priceVal) : 'Liên hệ';
            return {
                id: String(item.product_id),
                name: product?.name ?? '',
                price,
                image: extractFirstImageUrl(product?.images),
                quantity: item.quantity,
            };
        });
    }
    async ensureCart(customerId) {
        const existing = await database_1.prisma.shopping_carts.findFirst({
            where: { customer_id: customerId },
        });
        if (existing)
            return existing;
        return database_1.prisma.shopping_carts.create({
            data: { customer_id: customerId },
        });
    }
    async upsertItem(customerId, productId, quantity, unitPrice) {
        const cart = await this.ensureCart(customerId);
        const existing = await database_1.prisma.cart_items.findFirst({
            where: { cart_id: cart.id, product_id: productId },
        });
        if (existing) {
            const newQty = existing.quantity + quantity;
            await database_1.prisma.cart_items.update({
                where: { id: existing.id },
                data: {
                    quantity: newQty,
                    line_total: new library_1.Decimal(unitPrice * newQty),
                },
            });
        }
        else {
            await database_1.prisma.cart_items.create({
                data: {
                    cart_id: cart.id,
                    product_id: productId,
                    quantity,
                    unit_price: new library_1.Decimal(unitPrice),
                    line_total: new library_1.Decimal(unitPrice * quantity),
                },
            });
        }
    }
    async updateItem(customerId, productId, quantity) {
        const cart = await database_1.prisma.shopping_carts.findFirst({
            where: { customer_id: customerId },
        });
        if (!cart)
            return;
        const item = await database_1.prisma.cart_items.findFirst({
            where: { cart_id: cart.id, product_id: productId },
        });
        if (!item)
            return;
        await database_1.prisma.cart_items.update({
            where: { id: item.id },
            data: {
                quantity,
                line_total: new library_1.Decimal(Number(item.unit_price) * quantity),
            },
        });
    }
    async removeItem(customerId, productId) {
        const cart = await database_1.prisma.shopping_carts.findFirst({
            where: { customer_id: customerId },
        });
        if (!cart)
            return;
        await database_1.prisma.cart_items.deleteMany({
            where: { cart_id: cart.id, product_id: productId },
        });
    }
    async clearCart(customerId) {
        const cart = await database_1.prisma.shopping_carts.findFirst({
            where: { customer_id: customerId },
        });
        if (!cart)
            return;
        await database_1.prisma.cart_items.deleteMany({
            where: { cart_id: cart.id },
        });
    }
    async mergeCart(customerId, items) {
        for (const item of items) {
            const productId = parseInt(item.id, 10);
            if (isNaN(productId))
                continue;
            const unitPrice = typeof item.price === 'number'
                ? item.price
                : parseFloat(String(item.price));
            const resolvedPrice = isNaN(unitPrice) ? 0 : unitPrice;
            await this.upsertItem(customerId, productId, item.quantity, resolvedPrice);
        }
        return this.getCart(customerId);
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)()
], CartService);
//# sourceMappingURL=cart.service.js.map