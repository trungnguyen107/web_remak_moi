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
exports.ArticlesService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const database_1 = require("@remak/database");
const TTL_LIST = 300_000;
const TTL_DETAIL = 600_000;
function removeAccents(s) {
    if (!s)
        return '';
    return s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D');
}
let ArticlesService = class ArticlesService {
    cache;
    constructor(cache) {
        this.cache = cache;
    }
    async findAll(opts) {
        const { page = 1, limit = 12, category, q } = opts;
        const cacheKey = `articles:list:${JSON.stringify(opts)}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const where = { status: 'published' };
        if (category)
            where.blog_categories = { slug: category };
        let items = [];
        let total = 0;
        if (q) {
            const allPosts = await database_1.prisma.blog_posts.findMany({
                where,
                include: {
                    blog_categories: { select: { id: true, name: true, slug: true } },
                    users: { select: { id: true, full_name: true, avatar_url: true } },
                },
                orderBy: { published_at: 'desc' },
            });
            const qNorm = removeAccents(q).toLowerCase().trim();
            const qWords = qNorm.split(/\s+/).filter(Boolean);
            const itemsWithScore = allPosts
                .map((post) => {
                const titleNorm = removeAccents(post.title || '').toLowerCase();
                const excerptNorm = removeAccents(post.excerpt || '').toLowerCase();
                const contentNorm = removeAccents(post.content || '').toLowerCase();
                let score = 0;
                if (titleNorm.includes(qNorm)) {
                    score += 1000 + (titleNorm.startsWith(qNorm) ? 500 : 0) - titleNorm.indexOf(qNorm);
                }
                else if (excerptNorm.includes(qNorm) || contentNorm.includes(qNorm)) {
                    score += 200;
                }
                else if (qWords.length > 1 && qWords.every(word => titleNorm.includes(word))) {
                    score += 100;
                }
                else if (qWords.every(word => titleNorm.includes(word) ||
                    excerptNorm.includes(word) ||
                    contentNorm.includes(word))) {
                    score += 10;
                }
                return { post, score };
            })
                .filter((item) => item.score > 0);
            itemsWithScore.sort((a, b) => b.score - a.score);
            const filtered = itemsWithScore.map((item) => item.post);
            total = filtered.length;
            items = filtered.slice((page - 1) * limit, page * limit);
        }
        else {
            const [dbItems, dbTotal] = await Promise.all([
                database_1.prisma.blog_posts.findMany({
                    where,
                    include: {
                        blog_categories: { select: { id: true, name: true, slug: true } },
                        users: { select: { id: true, full_name: true, avatar_url: true } },
                    },
                    orderBy: { published_at: 'desc' },
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                database_1.prisma.blog_posts.count({ where }),
            ]);
            items = dbItems;
            total = dbTotal;
        }
        const result = {
            data: items.map(this.format),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
        await this.cache.set(cacheKey, result, TTL_LIST);
        return result;
    }
    async findBySlug(slug) {
        const cacheKey = `articles:slug:${slug}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const article = await database_1.prisma.blog_posts.findUnique({
            where: { slug, status: 'published' },
            select: { id: true }
        });
        if (!article)
            throw new common_1.NotFoundException('Bài viết không tồn tại');
        const updatedArticle = await database_1.prisma.blog_posts.update({
            where: { id: article.id },
            data: { view_count: { increment: 1 } },
            include: {
                blog_categories: { select: { id: true, name: true, slug: true } },
                users: { select: { id: true, full_name: true, avatar_url: true } },
            },
        });
        const result = this.format(updatedArticle);
        await this.cache.set(cacheKey, result, TTL_DETAIL);
        return result;
    }
    async findCategories() {
        return database_1.prisma.blog_categories.findMany({
            where: { is_active: true },
            orderBy: { display_order: 'asc' },
            select: { id: true, name: true, slug: true },
        });
    }
    async adminFindAll(opts) {
        const { page = 1, limit = 20, status, q } = opts;
        const where = {};
        if (status)
            where.status = status;
        if (q) {
            where.OR = [
                { title: { contains: q, mode: 'insensitive' } },
                { slug: { contains: q, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            database_1.prisma.blog_posts.findMany({
                where,
                include: {
                    blog_categories: { select: { id: true, name: true, slug: true } },
                    users: { select: { id: true, full_name: true } },
                },
                orderBy: { created_at: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            database_1.prisma.blog_posts.count({ where }),
        ]);
        return {
            data: items.map(this.format),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async adminFindById(id) {
        const article = await database_1.prisma.blog_posts.findUnique({
            where: { id },
            include: {
                blog_categories: { select: { id: true, name: true, slug: true } },
                users: { select: { id: true, full_name: true } },
            },
        });
        if (!article)
            throw new common_1.NotFoundException('Bài viết không tồn tại');
        return this.format(article);
    }
    async adminCreate(data) {
        try {
            const article = await database_1.prisma.blog_posts.create({
                data: {
                    title: data.title,
                    slug: data.slug,
                    excerpt: data.excerpt ?? null,
                    content: data.content,
                    featured_image_url: data.featuredImage ?? null,
                    images: data.images ?? null,
                    category_id: data.categoryId ? Number(data.categoryId) : null,
                    author_id: data.authorId ? Number(data.authorId) : 1,
                    status: data.status ?? 'draft',
                    published_at: data.status === 'published' ? new Date() : null,
                    meta_title: data.metaTitle ?? null,
                    meta_description: data.metaDescription ?? null,
                },
            });
            return this.format(article);
        }
        catch (e) {
            this.handlePrismaError(e);
        }
    }
    async adminUpdate(id, data) {
        const existing = await database_1.prisma.blog_posts.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Bài viết không tồn tại');
        try {
            const updated = await database_1.prisma.blog_posts.update({
                where: { id },
                data: {
                    ...(data.title !== undefined && { title: data.title }),
                    ...(data.slug !== undefined && { slug: data.slug }),
                    ...(data.excerpt !== undefined && { excerpt: data.excerpt }),
                    ...(data.content !== undefined && { content: data.content }),
                    ...(data.featuredImage !== undefined && { featured_image_url: data.featuredImage }),
                    ...(data.images !== undefined && { images: data.images }),
                    ...(data.categoryId !== undefined && {
                        category_id: data.categoryId ? Number(data.categoryId) : null,
                    }),
                    ...(data.status !== undefined && { status: data.status }),
                    ...(data.status === 'published' && !existing.published_at && { published_at: new Date() }),
                    ...(data.metaTitle !== undefined && { meta_title: data.metaTitle }),
                    ...(data.metaDescription !== undefined && { meta_description: data.metaDescription }),
                    updated_at: new Date(),
                },
                include: {
                    blog_categories: { select: { id: true, name: true, slug: true } },
                    users: { select: { id: true, full_name: true } },
                },
            });
            await this.cache.del(`articles:slug:${existing.slug}`);
            if (data.slug && data.slug !== existing.slug) {
                await this.cache.del(`articles:slug:${data.slug}`);
            }
            try {
                await this.cache.reset();
            }
            catch { }
            return this.format(updated);
        }
        catch (e) {
            this.handlePrismaError(e);
        }
    }
    async adminDelete(id) {
        const existing = await database_1.prisma.blog_posts.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Bài viết không tồn tại');
        await this.cache.del(`articles:slug:${existing.slug}`);
        try {
            await this.cache.reset();
        }
        catch { }
        await database_1.prisma.blog_posts.delete({ where: { id } });
    }
    handlePrismaError(e) {
        if (e?.code === 'P2002') {
            import('@nestjs/common').then(({ BadRequestException }) => {
                throw new BadRequestException('Đường dẫn (slug) đã tồn tại. Vui lòng dùng giá trị khác.');
            });
            throw new Error('Đường dẫn (slug) đã tồn tại. Vui lòng dùng giá trị khác.');
        }
        throw e;
    }
    format(a) {
        return {
            id: a.id,
            title: a.title,
            slug: a.slug,
            excerpt: a.excerpt,
            content: a.content,
            featuredImage: a.featured_image_url,
            images: (() => {
                if (!a.images)
                    return [];
                if (Array.isArray(a.images))
                    return a.images;
                if (typeof a.images === 'string') {
                    try {
                        const parsed = JSON.parse(a.images);
                        return Array.isArray(parsed) ? parsed : [];
                    }
                    catch {
                        return [];
                    }
                }
                return [];
            })(),
            category: a.blog_categories
                ? { id: a.blog_categories.id, name: a.blog_categories.name, slug: a.blog_categories.slug }
                : null,
            author: a.users
                ? { id: a.users.id, fullName: a.users.full_name, avatarUrl: a.users.avatar_url }
                : null,
            status: a.status,
            publishedAt: a.published_at,
            viewCount: a.view_count ?? 0,
            metaTitle: a.meta_title ?? null,
            metaDescription: a.meta_description ?? null,
        };
    }
};
exports.ArticlesService = ArticlesService;
exports.ArticlesService = ArticlesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [Object])
], ArticlesService);
//# sourceMappingURL=articles.service.js.map