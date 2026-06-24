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
exports.ProjectsService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const database_1 = require("@remak/database");
const TTL_LIST = 300_000;
const TTL_DETAIL = 600_000;
function removeAccents(s) {
    if (!s)
        return '';
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}
let ProjectsService = class ProjectsService {
    cache;
    constructor(cache) {
        this.cache = cache;
    }
    async findAll(opts) {
        const { page = 1, limit = 12, category, q } = opts;
        const cacheKey = `projects:list:${JSON.stringify(opts)}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const where = { status: 'published' };
        if (category)
            where.category = category;
        let items = [];
        let total = 0;
        if (q) {
            const all = await database_1.prisma.projects.findMany({ where, orderBy: [{ sort_order: 'asc' }, { created_at: 'desc' }] });
            const qNorm = removeAccents(q).toLowerCase().trim();
            const qWords = qNorm.split(/\s+/).filter(Boolean);
            const scored = all
                .map((p) => {
                const titleN = removeAccents(p.title || '').toLowerCase();
                const excerptN = removeAccents(p.excerpt || '').toLowerCase();
                const clientN = removeAccents(p.client_name || '').toLowerCase();
                let score = 0;
                if (titleN.includes(qNorm))
                    score += 1000 - titleN.indexOf(qNorm);
                else if (excerptN.includes(qNorm) || clientN.includes(qNorm))
                    score += 200;
                else if (qWords.every(w => titleN.includes(w)))
                    score += 100;
                else if (qWords.every(w => titleN.includes(w) || excerptN.includes(w) || clientN.includes(w)))
                    score += 10;
                return { p, score };
            })
                .filter((x) => x.score > 0)
                .sort((a, b) => b.score - a.score);
            total = scored.length;
            items = scored.slice((page - 1) * limit, page * limit).map((x) => x.p);
        }
        else {
            const [dbItems, dbTotal] = await Promise.all([
                database_1.prisma.projects.findMany({ where, orderBy: [{ sort_order: 'asc' }, { created_at: 'desc' }], skip: (page - 1) * limit, take: limit }),
                database_1.prisma.projects.count({ where }),
            ]);
            items = dbItems;
            total = dbTotal;
        }
        const result = { data: items.map(this.format), meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
        await this.cache.set(cacheKey, result, TTL_LIST);
        return result;
    }
    async findBySlug(slug) {
        const cacheKey = `projects:slug:${slug}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        const proj = await database_1.prisma.projects.findUnique({ where: { slug, status: 'published' }, select: { id: true } });
        if (!proj)
            throw new common_1.NotFoundException('Dự án không tồn tại');
        const updated = await database_1.prisma.projects.update({ where: { id: proj.id }, data: { view_count: { increment: 1 } } });
        const result = this.format(updated);
        await this.cache.set(cacheKey, result, TTL_DETAIL);
        return result;
    }
    async findCategories() {
        const rows = await database_1.prisma.projects.groupBy({
            by: ['category'],
            where: { status: 'published', category: { not: null } },
            _count: { id: true },
            orderBy: { _count: { id: 'desc' } },
        });
        return rows.map((r) => ({ category: r.category, count: r._count.id }));
    }
    async adminFindAll(opts) {
        const { page = 1, limit = 20, status, q } = opts;
        const where = {};
        if (status)
            where.status = status;
        if (q)
            where.OR = [{ title: { contains: q, mode: 'insensitive' } }, { client_name: { contains: q, mode: 'insensitive' } }];
        const [items, total] = await Promise.all([
            database_1.prisma.projects.findMany({ where, orderBy: [{ sort_order: 'asc' }, { created_at: 'desc' }], skip: (page - 1) * limit, take: limit }),
            database_1.prisma.projects.count({ where }),
        ]);
        return { data: items.map(this.format), meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
    }
    async adminFindById(id) {
        const proj = await database_1.prisma.projects.findUnique({ where: { id } });
        if (!proj)
            throw new common_1.NotFoundException('Dự án không tồn tại');
        return this.format(proj);
    }
    async adminCreate(data) {
        try {
            const proj = await database_1.prisma.projects.create({
                data: {
                    title: data.title,
                    slug: data.slug,
                    excerpt: data.excerpt ?? null,
                    content: data.content ?? null,
                    featured_image: data.featuredImage ?? null,
                    images: data.images ?? null,
                    client_name: data.clientName ?? null,
                    location: data.location ?? null,
                    category: data.category ?? null,
                    status: data.status ?? 'published',
                    sort_order: data.sortOrder ? Number(data.sortOrder) : 0,
                    completed_at: data.completedAt ? new Date(data.completedAt) : null,
                },
            });
            try {
                await this.cache.reset();
            }
            catch { }
            return this.format(proj);
        }
        catch (e) {
            if (e?.code === 'P2002')
                throw new common_1.BadRequestException('Slug đã tồn tại');
            throw e;
        }
    }
    async adminUpdate(id, data) {
        const existing = await database_1.prisma.projects.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Dự án không tồn tại');
        try {
            const updated = await database_1.prisma.projects.update({
                where: { id },
                data: {
                    ...(data.title !== undefined && { title: data.title }),
                    ...(data.slug !== undefined && { slug: data.slug }),
                    ...(data.excerpt !== undefined && { excerpt: data.excerpt }),
                    ...(data.content !== undefined && { content: data.content }),
                    ...(data.featuredImage !== undefined && { featured_image: data.featuredImage }),
                    ...(data.images !== undefined && { images: data.images }),
                    ...(data.clientName !== undefined && { client_name: data.clientName }),
                    ...(data.location !== undefined && { location: data.location }),
                    ...(data.category !== undefined && { category: data.category }),
                    ...(data.status !== undefined && { status: data.status }),
                    ...(data.sortOrder !== undefined && { sort_order: Number(data.sortOrder) }),
                    ...(data.completedAt !== undefined && { completed_at: data.completedAt ? new Date(data.completedAt) : null }),
                    updated_at: new Date(),
                },
            });
            await this.cache.del(`projects:slug:${existing.slug}`);
            if (data.slug && data.slug !== existing.slug)
                await this.cache.del(`projects:slug:${data.slug}`);
            try {
                await this.cache.reset();
            }
            catch { }
            return this.format(updated);
        }
        catch (e) {
            if (e?.code === 'P2002')
                throw new common_1.BadRequestException('Slug đã tồn tại');
            throw e;
        }
    }
    async adminDelete(id) {
        const existing = await database_1.prisma.projects.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Dự án không tồn tại');
        await this.cache.del(`projects:slug:${existing.slug}`);
        try {
            await this.cache.reset();
        }
        catch { }
        await database_1.prisma.projects.delete({ where: { id } });
    }
    format(p) {
        return {
            id: p.id,
            title: p.title,
            slug: p.slug,
            excerpt: p.excerpt,
            content: p.content,
            featuredImage: p.featured_image,
            images: (() => {
                if (!p.images)
                    return [];
                if (Array.isArray(p.images))
                    return p.images;
                try {
                    const parsed = JSON.parse(p.images);
                    return Array.isArray(parsed) ? parsed : [];
                }
                catch {
                    return [];
                }
            })(),
            clientName: p.client_name,
            location: p.location,
            category: p.category,
            status: p.status,
            viewCount: p.view_count ?? 0,
            sortOrder: p.sort_order ?? 0,
            completedAt: p.completed_at,
            createdAt: p.created_at,
        };
    }
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [Object])
], ProjectsService);
//# sourceMappingURL=projects.service.js.map