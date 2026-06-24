"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WishlistService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
let WishlistService = class WishlistService {
    async getWishlist(customerId) {
        const items = await database_1.prisma.customer_wishlist.findMany({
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
        return items.map((w) => ({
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
    async addToWishlist(customerId, productId) {
        const product = await database_1.prisma.products.findUnique({ where: { id: productId } });
        if (!product)
            throw new common_1.NotFoundException('Sản phẩm không tồn tại');
        const existing = await database_1.prisma.customer_wishlist.findFirst({
            where: { customer_id: customerId, product_id: productId },
        });
        if (existing)
            throw new common_1.ConflictException('Sản phẩm đã có trong danh sách yêu thích');
        const item = await database_1.prisma.customer_wishlist.create({
            data: { customer_id: customerId, product_id: productId },
        });
        return { success: true, id: item.id };
    }
    async removeFromWishlist(customerId, productId) {
        await database_1.prisma.customer_wishlist.deleteMany({
            where: { customer_id: customerId, product_id: productId },
        });
        return { success: true };
    }
    async isInWishlist(customerId, productId) {
        const item = await database_1.prisma.customer_wishlist.findFirst({
            where: { customer_id: customerId, product_id: productId },
        });
        return { inWishlist: !!item };
    }
};
exports.WishlistService = WishlistService;
exports.WishlistService = WishlistService = __decorate([
    (0, common_1.Injectable)()
], WishlistService);
//# sourceMappingURL=wishlist.service.js.map