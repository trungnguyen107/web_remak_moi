import { Injectable, NotFoundException, Inject, BadRequestException } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { prisma } from '@remak/database';

const TTL_LIST = 300_000;
const TTL_DETAIL = 600_000;

function removeAccents(s: string | null | undefined): string {
  if (!s) return '';
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

@Injectable()
export class ProjectsService {
  constructor(@Inject(CACHE_MANAGER) private cache: any) {}

  async findAll(opts: { page?: number; limit?: number; category?: string; q?: string }) {
    const { page = 1, limit = 12, category, q } = opts;
    const cacheKey = `projects:list:${JSON.stringify(opts)}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const where: any = { status: 'published' };
    if (category) where.category = category;

    let items: any[] = [];
    let total = 0;

    if (q) {
      const all = await prisma.projects.findMany({ where, orderBy: [{ sort_order: 'asc' }, { created_at: 'desc' }] });
      const qNorm = removeAccents(q).toLowerCase().trim();
      const qWords = qNorm.split(/\s+/).filter(Boolean);
      const scored = all
        .map((p: any) => {
          const titleN = removeAccents(p.title || '').toLowerCase();
          const excerptN = removeAccents(p.excerpt || '').toLowerCase();
          const clientN = removeAccents(p.client_name || '').toLowerCase();
          let score = 0;
          if (titleN.includes(qNorm)) score += 1000 - titleN.indexOf(qNorm);
          else if (excerptN.includes(qNorm) || clientN.includes(qNorm)) score += 200;
          else if (qWords.every(w => titleN.includes(w))) score += 100;
          else if (qWords.every(w => titleN.includes(w) || excerptN.includes(w) || clientN.includes(w))) score += 10;
          return { p, score };
        })
        .filter((x: any) => x.score > 0)
        .sort((a: any, b: any) => b.score - a.score);
      total = scored.length;
      items = scored.slice((page - 1) * limit, page * limit).map((x: any) => x.p);
    } else {
      const [dbItems, dbTotal] = await Promise.all([
        prisma.projects.findMany({ where, orderBy: [{ sort_order: 'asc' }, { created_at: 'desc' }], skip: (page - 1) * limit, take: limit }),
        prisma.projects.count({ where }),
      ]);
      items = dbItems;
      total = dbTotal;
    }

    const result = { data: items.map(this.format), meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
    await this.cache.set(cacheKey, result, TTL_LIST);
    return result;
  }

  async findBySlug(slug: string) {
    const cacheKey = `projects:slug:${slug}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const proj = await prisma.projects.findUnique({ where: { slug, status: 'published' }, select: { id: true } });
    if (!proj) throw new NotFoundException('Dự án không tồn tại');

    const updated = await prisma.projects.update({ where: { id: proj.id }, data: { view_count: { increment: 1 } } });
    const result = this.format(updated);
    await this.cache.set(cacheKey, result, TTL_DETAIL);
    return result;
  }

  async findCategories() {
    const rows = await prisma.projects.groupBy({
      by: ['category'],
      where: { status: 'published', category: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    });
    return rows.map((r: any) => ({ category: r.category, count: r._count.id }));
  }

  async adminFindAll(opts: { page?: number; limit?: number; status?: string; q?: string }) {
    const { page = 1, limit = 20, status, q } = opts;
    const where: any = {};
    if (status) where.status = status;
    if (q) where.OR = [{ title: { contains: q, mode: 'insensitive' } }, { client_name: { contains: q, mode: 'insensitive' } }];

    const [items, total] = await Promise.all([
      prisma.projects.findMany({ where, orderBy: [{ sort_order: 'asc' }, { created_at: 'desc' }], skip: (page - 1) * limit, take: limit }),
      prisma.projects.count({ where }),
    ]);

    return { data: items.map(this.format), meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async adminFindById(id: number) {
    const proj = await prisma.projects.findUnique({ where: { id } });
    if (!proj) throw new NotFoundException('Dự án không tồn tại');
    return this.format(proj);
  }

  async adminCreate(data: any) {
    try {
      const proj = await prisma.projects.create({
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
      try { await (this.cache as any).reset(); } catch {}
      return this.format(proj);
    } catch (e: any) {
      if (e?.code === 'P2002') throw new BadRequestException('Slug đã tồn tại');
      throw e;
    }
  }

  async adminUpdate(id: number, data: any) {
    const existing = await prisma.projects.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Dự án không tồn tại');
    try {
      const updated = await prisma.projects.update({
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
      if (data.slug && data.slug !== existing.slug) await this.cache.del(`projects:slug:${data.slug}`);
      try { await (this.cache as any).reset(); } catch {}
      return this.format(updated);
    } catch (e: any) {
      if (e?.code === 'P2002') throw new BadRequestException('Slug đã tồn tại');
      throw e;
    }
  }

  async adminDelete(id: number) {
    const existing = await prisma.projects.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Dự án không tồn tại');
    await this.cache.del(`projects:slug:${existing.slug}`);
    try { await (this.cache as any).reset(); } catch {}
    await prisma.projects.delete({ where: { id } });
  }

  private format(p: any) {
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content,
      featuredImage: p.featured_image,
      images: (() => {
        if (!p.images) return [];
        if (Array.isArray(p.images)) return p.images;
        try { const parsed = JSON.parse(p.images); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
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
}
