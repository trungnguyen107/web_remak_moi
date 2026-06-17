"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const database_1 = require("@remak/database");
function removeAccents(s) {
    return s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D');
}
const PRODUCT_INCLUDE = {
    categories: { select: { id: true, name: true, slug: true } },
    product_images: { orderBy: { display_order: 'asc' } },
};
const TTL_LIST = 10_000;
const TTL_DETAIL = 30_000;
let ProductsService = class ProductsService {
    cache;
    constructor(cache) {
        this.cache = cache;
    }
    async findAll(opts) {
        const { q, category, page = 1, limit = 20, featured } = opts;
        const cacheKey = `products:list:${JSON.stringify(opts)}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const where = { is_active: true };
        if (q) {
            const words = q.split(/\s+/).filter(w => w.length > 0);
            where.AND = words.map(word => {
                const nword = removeAccents(word).trim();
                return {
                    OR: [
                        { slug: { contains: nword, mode: 'insensitive' } },
                        { name: { contains: word, mode: 'insensitive' } },
                        { name: { contains: nword, mode: 'insensitive' } },
                        { description: { contains: word, mode: 'insensitive' } },
                        { description: { contains: nword, mode: 'insensitive' } },
                        { short_description: { contains: word, mode: 'insensitive' } },
                        { short_description: { contains: nword, mode: 'insensitive' } },
                        { meta_keywords: { contains: word, mode: 'insensitive' } },
                        { meta_keywords: { contains: nword, mode: 'insensitive' } },
                        { categories: { name: { contains: word, mode: 'insensitive' } } },
                        { categories: { name: { contains: nword, mode: 'insensitive' } } },
                        { categories: { slug: { contains: nword, mode: 'insensitive' } } },
                    ]
                };
            });
        }
        if (category)
            where.categories = { slug: category };
        if (featured)
            where.is_featured = true;
        const [items, total] = await Promise.all([
            database_1.prisma.products.findMany({
                where,
                include: PRODUCT_INCLUDE,
                orderBy: [{ is_featured: 'desc' }, { created_at: 'desc' }],
                skip: (page - 1) * limit,
                take: limit,
            }),
            database_1.prisma.products.count({ where }),
        ]);
        const result = {
            data: items.map(this.format),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
        await this.cache.set(cacheKey, result, TTL_LIST);
        return result;
    }
    async findBySlug(slug) {
        const cacheKey = `products:slug:${slug}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const product = await database_1.prisma.products.findUnique({
            where: { slug },
            include: {
                ...PRODUCT_INCLUDE,
                product_variants: true,
                product_reviews: {
                    where: { is_approved: true },
                    take: 10,
                    orderBy: { created_at: 'desc' },
                },
                brands: { select: { id: true, name: true, slug: true } },
            },
        });
        if (!product)
            throw new common_1.NotFoundException('Sản phẩm không tồn tại');
        await database_1.prisma.products.update({
            where: { id: product.id },
            data: { view_count: { increment: 1 } },
        });
        const result = this.format(product);
        await this.cache.set(cacheKey, result, TTL_DETAIL);
        return result;
    }
    async findFlashSale(limit = 8) {
        const cacheKey = `products:flash-sale:${limit}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const items = await database_1.prisma.products.findMany({
            where: { is_active: true, is_featured: true },
            include: PRODUCT_INCLUDE,
            orderBy: { view_count: 'desc' },
            take: limit,
        });
        const result = items.map(this.format);
        await this.cache.set(cacheKey, result, TTL_LIST);
        return result;
    }
    async adminFindAll(opts) {
        const { page = 1, limit = 20, q } = opts;
        const where = {};
        if (q)
            where.name = { contains: q, mode: 'insensitive' };
        const [items, total] = await Promise.all([
            database_1.prisma.products.findMany({
                where,
                include: PRODUCT_INCLUDE,
                orderBy: { created_at: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            database_1.prisma.products.count({ where }),
        ]);
        return {
            data: items.map(this.format),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async adminFindById(id) {
        const product = await database_1.prisma.products.findUnique({
            where: { id },
            include: {
                ...PRODUCT_INCLUDE,
                product_variants: true,
                brands: { select: { id: true, name: true, slug: true } },
            },
        });
        if (!product)
            throw new common_1.NotFoundException('Sản phẩm không tồn tại');
        return this.format(product);
    }
    async adminUpdate(id, data) {
        const existing = await database_1.prisma.products.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Sản phẩm không tồn tại');
        await database_1.prisma.products.update({
            where: { id },
            data: {
                ...(data.name !== undefined && { name: data.name }),
                ...(data.slug !== undefined && { slug: data.slug }),
                ...(data.sku !== undefined && { sku: data.sku }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.shortDescription !== undefined && { short_description: data.shortDescription }),
                ...(data.price !== undefined && { price: data.price }),
                ...(data.originalPrice !== undefined && { original_price: data.originalPrice }),
                ...(data.categoryId !== undefined && { category_id: data.categoryId }),
                ...(data.isActive !== undefined && { is_active: data.isActive }),
                ...(data.isFeatured !== undefined && { is_featured: data.isFeatured }),
                ...(data.metaTitle !== undefined && { meta_title: data.metaTitle }),
                ...(data.metaDescription !== undefined && { meta_description: data.metaDescription }),
                ...(data.metaKeywords !== undefined && { meta_keywords: data.metaKeywords }),
                ...(data.attributes !== undefined && { attributes: data.attributes }),
                ...(data.stockQuantity !== undefined && { stock_quantity: data.stockQuantity }),
                updated_at: new Date(),
            },
        });
        if (Array.isArray(data.images)) {
            await database_1.prisma.product_images.deleteMany({ where: { product_id: id } });
            if (data.images.length > 0) {
                await database_1.prisma.product_images.createMany({
                    data: data.images.map((url, idx) => ({
                        product_id: id,
                        image_url: url,
                        alt_text: data.name || existing.name,
                        display_order: idx,
                        is_featured: idx === 0,
                    })),
                });
            }
            await database_1.prisma.products.update({
                where: { id },
                data: { images: data.images },
            });
        }
        if (Array.isArray(data.variants)) {
            await database_1.prisma.product_variants.deleteMany({ where: { product_id: id } });
            if (data.variants.length > 0) {
                await database_1.prisma.product_variants.createMany({
                    data: data.variants.map((v) => ({
                        product_id: id,
                        sku: v.sku,
                        name: v.name || v.variant_name || null,
                        price: v.price ? Number(v.price) : Number(existing.price),
                        stock_quantity: v.stock_quantity ? Number(v.stock_quantity) : 0,
                        image_url: v.image_url || v.imageUrl || null,
                        is_active: v.is_active !== undefined ? Boolean(v.is_active) : true,
                        variant_attributes: v.attributes ? (typeof v.attributes === 'string' ? v.attributes : JSON.stringify(v.attributes)) : null,
                    })),
                });
            }
        }
        await this.cache.del(`products:slug:${existing.slug}`);
        if (data.slug && data.slug !== existing.slug) {
            await this.cache.del(`products:slug:${data.slug}`);
        }
        return this.adminFindById(id);
    }
    async adminUpdateImages(id, images) {
        const existing = await database_1.prisma.products.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Sản phẩm không tồn tại');
        await database_1.prisma.product_images.deleteMany({ where: { product_id: id } });
        if (images.length > 0) {
            await database_1.prisma.product_images.createMany({
                data: images.map((url, idx) => ({
                    product_id: id,
                    image_url: url,
                    alt_text: existing.name,
                    display_order: idx,
                    is_featured: idx === 0,
                })),
            });
        }
        await database_1.prisma.products.update({
            where: { id },
            data: { images: images, updated_at: new Date() },
        });
        await this.cache.del(`products:slug:${existing.slug}`);
        return this.adminFindById(id);
    }
    async adminCreate(data) {
        const slug = data.slug || data.name
            .toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd').replace(/Đ/g, 'd')
            .replace(/[^a-z0-9\s-]/g, '')
            .trim().replace(/\s+/g, '-');
        const sku = data.erp_item_code || `SKU-${Date.now()}`;
        const product = await database_1.prisma.products.create({
            data: {
                name: data.name,
                slug,
                sku,
                description: data.description || '',
                short_description: data.shortDescription || null,
                category_id: data.categoryId ? Number(data.categoryId) : 1,
                price: data.price ? Number(data.price) : 0,
                stock_quantity: data.stockQuantity ? Number(data.stockQuantity) : 0,
                meta_title: data.metaTitle || null,
                meta_description: data.metaDescription || null,
                meta_keywords: data.metaKeywords || null,
                attributes: data.attributes ? (typeof data.attributes === 'string' ? data.attributes : JSON.stringify(data.attributes)) : null,
                is_active: true,
                is_featured: false,
            },
            include: PRODUCT_INCLUDE,
        });
        if (data.images && data.images.length > 0) {
            await database_1.prisma.product_images.createMany({
                data: data.images.map((url, idx) => ({
                    product_id: product.id,
                    image_url: url,
                    alt_text: product.name,
                    display_order: idx,
                    is_featured: idx === 0,
                })),
            });
            await database_1.prisma.products.update({
                where: { id: product.id },
                data: { images: data.images },
            });
        }
        if (data.variants && data.variants.length > 0) {
            await database_1.prisma.product_variants.createMany({
                data: data.variants.map((v) => ({
                    product_id: product.id,
                    sku: v.sku,
                    name: v.name || v.variant_name || null,
                    price: v.price ? Number(v.price) : Number(product.price),
                    stock_quantity: v.stock_quantity ? Number(v.stock_quantity) : 0,
                    image_url: v.image_url || v.imageUrl || null,
                    is_active: v.is_active !== undefined ? Boolean(v.is_active) : true,
                    variant_attributes: v.attributes ? (typeof v.attributes === 'string' ? v.attributes : JSON.stringify(v.attributes)) : null,
                })),
            });
        }
        return this.adminFindById(product.id);
    }
    async adminDelete(id) {
        const existing = await database_1.prisma.products.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Sản phẩm không tồn tại');
        await database_1.prisma.product_images.deleteMany({ where: { product_id: id } });
        await database_1.prisma.products.delete({ where: { id } });
        await this.cache.del(`products:slug:${existing.slug}`);
        return { success: true, id };
    }
    erpSync(itemCode) {
        const mockDb = {
            'RMKCA-001': { name: 'Bông khoáng cách âm REMAK 50mm', category: 'cach-am', price: 185000, description: 'Bông khoáng cách âm dày 50mm, mật độ 80kg/m3, chống cháy cấp A1.' },
            'RMKCA-002': { name: 'Tấm cách âm REMAK Studio 100mm', category: 'cach-am', price: 320000, description: 'Tấm cách âm dày 100mm dùng cho phòng thu, hội trường.' },
            'RMKCN-001': { name: 'Bông thủy tinh cách nhiệt REMAK 75mm', category: 'cach-nhiet', price: 95000, description: 'Bông thủy tinh cách nhiệt 75mm, chịu nhiệt đến 500°C.' },
            'RMKBO-001': { name: 'Ống bảo ôn Rubber Foam 25mm', category: 'bao-on', price: 45000, description: 'Ống bảo ôn cao su lưu hóa EPDM, dùng cho đường ống lạnh.' },
        };
        const product = mockDb[itemCode.toUpperCase()];
        if (!product) {
            return {
                found: false,
                message: `Không tìm thấy mã ERP "${itemCode}" trong hệ thống. Vui lòng nhập thủ công.`,
            };
        }
        return { found: true, data: product };
    }
    format(p) {
        let images = [];
        if (p.product_images && p.product_images.length > 0) {
            images = p.product_images.map((img) => img.image_url).filter(Boolean);
        }
        else if (p.images) {
            if (Array.isArray(p.images)) {
                images = p.images.filter(Boolean);
            }
            else if (typeof p.images === 'string') {
                try {
                    images = JSON.parse(p.images);
                }
                catch {
                    images = [];
                }
            }
        }
        let parsedAttributes = null;
        if (p.attributes) {
            if (typeof p.attributes === 'string') {
                try {
                    parsedAttributes = JSON.parse(p.attributes);
                }
                catch {
                    parsedAttributes = {};
                }
            }
            else {
                parsedAttributes = p.attributes;
            }
        }
        return {
            id: p.id,
            sku: p.sku,
            name: p.name,
            slug: p.slug,
            price: p.price ? Number(p.price) : 0,
            originalPrice: p.original_price ? Number(p.original_price) : null,
            images,
            category: p.categories ?? null,
            brand: p.brands ?? null,
            description: p.description,
            shortDescription: p.short_description,
            specifications: p.specifications,
            isFeatured: p.is_featured,
            isActive: p.is_active,
            avgRating: Number(p.avg_rating ?? 0),
            reviewCount: p.review_count ?? 0,
            viewCount: p.view_count ?? 0,
            stockQuantity: p.stock_quantity ?? 0,
            variants: p.product_variants ?? [],
            reviews: (p.product_reviews ?? []).map((r) => ({
                id: r.id,
                rating: r.rating,
                reviewerName: r.reviewer_name,
                comment: r.content,
                createdAt: r.created_at,
            })),
            metaTitle: p.meta_title ?? null,
            metaDescription: p.meta_description ?? null,
            metaKeywords: p.meta_keywords ?? null,
            attributes: parsedAttributes,
            unit: parsedAttributes?.unit ?? null,
        };
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [Object])
], ProductsService);
//# sourceMappingURL=products.service.js.map