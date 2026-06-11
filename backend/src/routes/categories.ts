import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/categories
router.get('/', async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        iconUrl: true,
        imageUrl: true,
        description: true,
        parentId: true,
        displayOrder: true,
        _count: { select: { products: true } },
      },
    });

    res.json(
      categories.map((c: any) => ({
        ...c,
        productCount: c._count.products,
        _count: undefined,
      })),
    );
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/categories/:slug
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug, isActive: true },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    if (!category) {
      res.status(404).json({ error: 'Danh mục không tồn tại' });
      return;
    }
    res.json(category);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/categories/:slug/products
router.get('/:slug/products', async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, parseInt(req.query.limit as string) || 20);
    const q = req.query.q as string | undefined;

    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug },
    });
    if (!category) {
      res.status(404).json({ error: 'Danh mục không tồn tại' });
      return;
    }

    const where: any = { isActive: true, categoryId: category.id };
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images_rel: { orderBy: { displayOrder: 'asc' }, take: 1 },
        },
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      category: { id: category.id, name: category.name, slug: category.slug },
      data: items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
