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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const database_1 = require("@remak/database");
const TTL = 600_000;
let CategoriesService = class CategoriesService {
    cache;
    constructor(cache) {
        this.cache = cache;
    }
    async findAll() {
        const cacheKey = 'categories:all';
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const categories = await database_1.prisma.categories.findMany({
            where: { is_active: true },
            orderBy: [{ display_order: 'asc' }, { name: 'asc' }],
            select: {
                id: true,
                name: true,
                slug: true,
                icon_url: true,
                image_url: true,
                description: true,
                parent_id: true,
                display_order: true,
                _count: { select: { products: true } },
            },
        });
        const result = categories.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            iconUrl: c.icon_url,
            imageUrl: c.image_url,
            description: c.description,
            parentId: c.parent_id,
            displayOrder: c.display_order,
            productCount: c._count?.products ?? 0,
        }));
        await this.cache.set(cacheKey, result, TTL);
        return result;
    }
    async findBySlug(slug) {
        const cacheKey = `categories:slug:${slug}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const category = await database_1.prisma.categories.findUnique({
            where: { slug, is_active: true },
            include: {
                other_categories: {
                    where: { is_active: true },
                    orderBy: { display_order: 'asc' },
                },
            },
        });
        if (!category)
            throw new common_1.NotFoundException('Danh mục không tồn tại');
        await this.cache.set(cacheKey, category, TTL);
        return category;
    }
    async findProducts(slug, opts) {
        const { page = 1, limit = 20, q } = opts;
        const cacheKey = `categories:${slug}:products:${JSON.stringify(opts)}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const category = await database_1.prisma.categories.findUnique({ where: { slug } });
        if (!category)
            throw new common_1.NotFoundException('Danh mục không tồn tại');
        const where = { is_active: true, category_id: category.id };
        if (q) {
            where.OR = [
                { name: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            database_1.prisma.products.findMany({
                where,
                include: {
                    product_images: { orderBy: { display_order: 'asc' }, take: 1 },
                },
                orderBy: [{ is_featured: 'desc' }, { created_at: 'desc' }],
                skip: (page - 1) * limit,
                take: limit,
            }),
            database_1.prisma.products.count({ where }),
        ]);
        const result = {
            category: { id: category.id, name: category.name, slug: category.slug },
            data: items,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
        await this.cache.set(cacheKey, result, 60_000);
        return result;
    }
    async adminCreate(data) {
        const existing = await database_1.prisma.categories.findUnique({ where: { slug: data.slug } });
        if (existing)
            throw new common_1.ConflictException('Slug đã tồn tại');
        const category = await database_1.prisma.categories.create({
            data: {
                name: data.name,
                slug: data.slug,
                description: data.description ?? null,
                is_active: true,
            },
        });
        await this.cache.reset();
        return { id: category.id, name: category.name, slug: category.slug, description: category.description, isActive: category.is_active };
    }
    async adminUpdate(id, data) {
        const category = await database_1.prisma.categories.findUnique({ where: { id } });
        if (!category)
            throw new common_1.NotFoundException('Danh mục không tồn tại');
        if (data.slug && data.slug !== category.slug) {
            const dup = await database_1.prisma.categories.findUnique({ where: { slug: data.slug } });
            if (dup)
                throw new common_1.ConflictException('Slug đã tồn tại');
        }
        const updated = await database_1.prisma.categories.update({
            where: { id },
            data: {
                ...(data.name !== undefined && { name: data.name }),
                ...(data.slug !== undefined && { slug: data.slug }),
                ...(data.description !== undefined && { description: data.description || null }),
            },
        });
        await this.cache.reset();
        return { id: updated.id, name: updated.name, slug: updated.slug, description: updated.description, isActive: updated.is_active };
    }
    async adminDelete(id) {
        const category = await database_1.prisma.categories.findUnique({ where: { id } });
        if (!category)
            throw new common_1.NotFoundException('Danh mục không tồn tại');
        await database_1.prisma.categories.update({ where: { id }, data: { is_active: false } });
        await this.cache.reset();
        return { success: true };
    }
    async adminFindAll() {
        const categories = await database_1.prisma.categories.findMany({
            orderBy: [{ display_order: 'asc' }, { name: 'asc' }],
            select: {
                id: true, name: true, slug: true, description: true, is_active: true,
                _count: { select: { products: true } },
            },
        });
        return categories.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description,
            isActive: c.is_active,
            productCount: c._count?.products ?? 0,
        }));
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [Object])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map