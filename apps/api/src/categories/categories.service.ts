import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { prisma } from '@remak/database';

const TTL = 600_000;

@Injectable()
export class CategoriesService {
  constructor(@Inject(CACHE_MANAGER) private cache: any) {}

  async findAll() {
    const cacheKey = 'categories:all';
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const categories = await prisma.categories.findMany({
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

    const result = categories.map((c: any) => ({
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

  async findBySlug(slug: string) {
    const cacheKey = `categories:slug:${slug}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const category = await prisma.categories.findUnique({
      where: { slug, is_active: true },
      include: {
        other_categories: {
          where: { is_active: true },
          orderBy: { display_order: 'asc' },
        },
      },
    });

    if (!category) throw new NotFoundException('Danh mục không tồn tại');

    await this.cache.set(cacheKey, category, TTL);
    return category;
  }

  async findProducts(
    slug: string,
    opts: { page?: number; limit?: number; q?: string },
  ) {
    const { page = 1, limit = 20, q } = opts;
    const cacheKey = `categories:${slug}:products:${JSON.stringify(opts)}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const category = await prisma.categories.findUnique({ where: { slug } });
    if (!category) throw new NotFoundException('Danh mục không tồn tại');

    const where: any = { is_active: true, category_id: category.id };
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.products.findMany({
        where,
        include: {
          product_images: { orderBy: { display_order: 'asc' }, take: 1 },
        },
        orderBy: [{ is_featured: 'desc' }, { created_at: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.products.count({ where }),
    ]);

    const result = {
      category: { id: category.id, name: category.name, slug: category.slug },
      data: items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };

    await this.cache.set(cacheKey, result, 60_000);
    return result;
  }

  async adminCreate(data: { name: string; slug: string; type?: string; description?: string }) {
    const existing = await prisma.categories.findUnique({ where: { slug: data.slug } });
    if (existing) throw new ConflictException('Slug đã tồn tại');
    const category = await prisma.categories.create({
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

  async adminUpdate(id: number, data: { name?: string; slug?: string; description?: string }) {
    const category = await prisma.categories.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Danh mục không tồn tại');
    if (data.slug && data.slug !== category.slug) {
      const dup = await prisma.categories.findUnique({ where: { slug: data.slug } });
      if (dup) throw new ConflictException('Slug đã tồn tại');
    }
    const updated = await prisma.categories.update({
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

  async adminDelete(id: number) {
    const category = await prisma.categories.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Danh mục không tồn tại');
    await prisma.categories.update({ where: { id }, data: { is_active: false } });
    await this.cache.reset();
    return { success: true };
  }

  async adminFindAll() {
    const categories = await prisma.categories.findMany({
      orderBy: [{ display_order: 'asc' }, { name: 'asc' }],
      select: {
        id: true, name: true, slug: true, description: true, is_active: true,
        _count: { select: { products: true } },
      },
    });
    return categories.map((c: any) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      isActive: c.is_active,
      productCount: c._count?.products ?? 0,
    }));
  }
}
