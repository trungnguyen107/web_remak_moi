import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// Tất cả admin routes đều cần xác thực + role admin
router.use(requireAuth, requireRole('admin', 'super_admin', 'manager'));

// ─── Dashboard ─────────────────────────────────────────────────────────────

router.get('/dashboard', async (_req: Request, res: Response) => {
  try {
    const [productCount, articleCount, messageCount, newMessageCount] =
      await Promise.all([
        prisma.product.count({ where: { isActive: true } }),
        prisma.blogPost.count({ where: { status: 'published' } }),
        prisma.contactMessage.count(),
        prisma.contactMessage.count({ where: { status: 'new' } }),
      ]);

    res.json({
      products: productCount,
      articles: articleCount,
      messages: messageCount,
      newMessages: newMessageCount,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Products CRUD ─────────────────────────────────────────────────────────

router.get('/products', async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, parseInt(req.query.limit as string) || 30);
    const q = req.query.q as string | undefined;

    const where: any = {};
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      data: items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/products', async (req: Request, res: Response) => {
  try {
    const {
      sku, name, slug, description, shortDescription,
      categoryId, brandId, price, originalPrice,
      images, specifications, isFeatured, isActive,
      metaTitle, metaDescription, metaKeywords,
    } = req.body;

    if (!sku || !name || !slug || !categoryId || !price) {
      res.status(400).json({ error: 'Thiếu: sku, name, slug, categoryId, price' });
      return;
    }

    const product = await prisma.product.create({
      data: {
        sku,
        name,
        slug,
        description: description || '',
        shortDescription,
        categoryId: Number(categoryId),
        brandId: brandId ? Number(brandId) : null,
        price,
        originalPrice: originalPrice || null,
        images: images || null,
        specifications: specifications || null,
        isFeatured: isFeatured ?? false,
        isActive: isActive ?? true,
        metaTitle,
        metaDescription,
        metaKeywords,
      },
    });

    res.status(201).json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/products/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });
    if (!product) { res.status(404).json({ error: 'Không tìm thấy sản phẩm' }); return; }
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/products/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...data,
        categoryId: data.categoryId ? Number(data.categoryId) : undefined,
        brandId: data.brandId ? Number(data.brandId) : undefined,
        updatedAt: new Date(),
      },
    });

    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/products/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    // Soft delete
    await prisma.product.update({
      where: { id },
      data: { isActive: false, updatedAt: new Date() },
    });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Articles CRUD ─────────────────────────────────────────────────────────

router.get('/articles', async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, parseInt(req.query.limit as string) || 30);

    const [items, total] = await Promise.all([
      prisma.blogPost.findMany({
        include: {
          category: { select: { id: true, name: true } },
          author: { select: { id: true, fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blogPost.count(),
    ]);

    res.json({
      data: items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/articles/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { title, slug, excerpt, content, status, featuredImageUrl, categoryId, metaTitle, metaDescription } = req.body;

    const article = await prisma.blogPost.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(slug && { slug }),
        ...(excerpt !== undefined && { excerpt }),
        ...(content && { content }),
        ...(status && { status }),
        ...(featuredImageUrl !== undefined && { featuredImageUrl }),
        ...(categoryId && { categoryId: Number(categoryId) }),
        ...(metaTitle !== undefined && { metaTitle }),
        ...(metaDescription !== undefined && { metaDescription }),
        ...(status === 'published' && { publishedAt: new Date() }),
        updatedAt: new Date(),
      },
    });

    res.json(article);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/articles/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.blogPost.update({
      where: { id },
      data: { status: 'archived', updatedAt: new Date() },
    });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Contact Messages ───────────────────────────────────────────────────────

router.get('/messages', async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, parseInt(req.query.limit as string) || 30);
    const status = req.query.status as string | undefined;

    const where: any = {};
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.contactMessage.count({ where }),
    ]);

    res.json({
      data: items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/messages/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { status, replyMessage } = req.body;

    const message = await prisma.contactMessage.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(replyMessage && {
          replyMessage,
          repliedAt: new Date(),
        }),
      },
    });

    res.json(message);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Categories ─────────────────────────────────────────────────────────────

router.get('/categories', async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: true } } },
    });
    res.json(categories);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
