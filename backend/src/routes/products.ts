import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

const PRODUCT_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  images_rel: { orderBy: { displayOrder: 'asc' as const } },
} as const;

function formatProduct(p: any) {
  const images =
    p.images_rel?.length > 0
      ? p.images_rel.map((img: any) => img.imageUrl)
      : typeof p.images === 'string'
        ? JSON.parse(p.images)
        : p.images ?? [];

  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    images,
    category: p.category ?? null,
    brand: p.brand ?? null,
    description: p.description,
    shortDescription: p.shortDescription,
    specifications: p.specifications,
    attributes: typeof p.attributes === 'string' ? JSON.parse(p.attributes) : (p.attributes ?? null),
    isFeatured: p.isFeatured,
    isActive: p.isActive,
    avgRating: Number(p.avgRating),
    reviewCount: p.reviewCount,
    viewCount: p.viewCount,
    stockQuantity: p.stockQuantity,
    variants: p.variants ?? [],
    reviews: p.reviews ?? [],
    metaTitle: p.metaTitle ?? null,
    metaDescription: p.metaDescription ?? null,
  };
}

// GET /api/products?q=&category=&page=&limit=&featured=
router.get('/', async (req: Request, res: Response) => {
  try {
    const q = req.query.q as string | undefined;
    const category = req.query.category as string | undefined;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, parseInt(req.query.limit as string) || 20);
    const featured = req.query.featured === 'true';

    const where: any = { isActive: true };
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { shortDescription: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (category) where.category = { slug: category };
    if (featured) where.isFeatured = true;

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: PRODUCT_INCLUDE,
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      data: items.map(formatProduct),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/flash-sale
router.get('/flash-sale', async (req: Request, res: Response) => {
  try {
    const limit = Math.min(20, parseInt(req.query.limit as string) || 8);
    const items = await prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      include: PRODUCT_INCLUDE,
      orderBy: { viewCount: 'desc' },
      take: limit,
    });
    res.json(items.map(formatProduct));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:slug
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        ...PRODUCT_INCLUDE,
        brand: { select: { id: true, name: true, slug: true } },
        variants: true,
        reviews: {
          where: { isApproved: true },
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      res.status(404).json({ error: 'Sản phẩm không tồn tại' });
      return;
    }

    // increment view count (fire and forget)
    prisma.product.update({
      where: { id: product.id },
      data: { viewCount: { increment: 1 } },
    }).catch(() => {});

    res.json(formatProduct(product));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
