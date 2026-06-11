import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { prisma } from '@remak/database';

const TTL_LIST = 300_000;
const TTL_DETAIL = 600_000;

@Injectable()
export class ArticlesService {
  constructor(@Inject(CACHE_MANAGER) private cache: any) {}

  // ─── Public ───────────────────────────────────────────────────────────
  async findAll(opts: { page?: number; limit?: number; category?: string }) {
    const { page = 1, limit = 12, category } = opts;
    const cacheKey = `articles:list:${JSON.stringify(opts)}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const where: any = { status: 'published' };
    if (category) where.blog_categories = { slug: category };

    const [items, total] = await Promise.all([
      prisma.blog_posts.findMany({
        where,
        include: {
          blog_categories: { select: { id: true, name: true, slug: true } },
          users: { select: { id: true, full_name: true, avatar_url: true } },
        },
        orderBy: { published_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blog_posts.count({ where }),
    ]);

    const result = {
      data: items.map(this.format),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };

    await this.cache.set(cacheKey, result, TTL_LIST);
    return result;
  }

  async findBySlug(slug: string) {
    const cacheKey = `articles:slug:${slug}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const article = await prisma.blog_posts.findUnique({
      where: { slug, status: 'published' },
      include: {
        blog_categories: { select: { id: true, name: true, slug: true } },
        users: { select: { id: true, full_name: true, avatar_url: true } },
      },
    });

    if (!article) throw new NotFoundException('Bài viết không tồn tại');

    await prisma.blog_posts.update({
      where: { id: article.id },
      data: { view_count: { increment: 1 } },
    });

    const result = this.format(article);
    await this.cache.set(cacheKey, result, TTL_DETAIL);
    return result;
  }

  // ─── Admin methods ─────────────────────────────────────────────────────
  async adminFindAll(opts: { page?: number; limit?: number; status?: string }) {
    const { page = 1, limit = 20, status } = opts;
    const where: any = {};
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      prisma.blog_posts.findMany({
        where,
        include: {
          blog_categories: { select: { id: true, name: true, slug: true } },
          users: { select: { id: true, full_name: true } },
        },
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blog_posts.count({ where }),
    ]);

    return {
      data: items.map(this.format),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async adminFindById(id: number) {
    const article = await prisma.blog_posts.findUnique({
      where: { id },
      include: {
        blog_categories: { select: { id: true, name: true, slug: true } },
        users: { select: { id: true, full_name: true } },
      },
    });
    if (!article) throw new NotFoundException('Bài viết không tồn tại');
    return this.format(article);
  }

  async adminCreate(data: any) {
    const article = await prisma.blog_posts.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt ?? null,
        content: data.content,
        featured_image_url: data.featuredImage ?? null,
        category_id: data.categoryId ? Number(data.categoryId) : null,
        author_id: data.authorId ? Number(data.authorId) : 1,
        status: data.status ?? 'draft',
        published_at: data.status === 'published' ? new Date() : null,
        meta_title: data.metaTitle ?? null,
        meta_description: data.metaDescription ?? null,
      },
    });
    return this.format(article as any);
  }

  async adminUpdate(id: number, data: any) {
    const existing = await prisma.blog_posts.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Bài viết không tồn tại');

    const updated = await prisma.blog_posts.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.slug !== undefined && { slug: data.slug }),
        ...(data.excerpt !== undefined && { excerpt: data.excerpt }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.featuredImage !== undefined && { featured_image_url: data.featuredImage }),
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

    // Xóa cache bài viết cũ
    await this.cache.del(`articles:slug:${existing.slug}`);

    return this.format(updated as any);
  }

  async adminDelete(id: number) {
    const existing = await prisma.blog_posts.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Bài viết không tồn tại');
    await this.cache.del(`articles:slug:${existing.slug}`);
    await prisma.blog_posts.delete({ where: { id } });
  }

  private format(a: any) {
    return {
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      content: a.content,
      featuredImage: a.featured_image_url,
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
}
