import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

function formatArticle(a: any) {
  return {
    id: a.id,
    title: a.title,
    slug: a.slug,
    excerpt: a.excerpt,
    content: a.content,
    featuredImage: a.featuredImageUrl,
    category: a.category ?? null,
    author: a.author ?? null,
    status: a.status,
    publishedAt: a.publishedAt,
    viewCount: a.viewCount,
    metaTitle: a.metaTitle,
    metaDescription: a.metaDescription,
  };
}

// GET /api/articles?category=&page=&limit=
router.get('/', async (req: Request, res: Response) => {
  try {
    const category = req.query.category as string | undefined;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 12);

    const where: any = { status: 'published' };
    if (category) where.category = { slug: category };

    const [items, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          author: { select: { id: true, fullName: true, avatarUrl: true } },
        },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blogPost.count({ where }),
    ]);

    res.json({
      data: items.map(formatArticle),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/articles/:slug
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const article = await prisma.blogPost.findUnique({
      where: { slug: req.params.slug, status: 'published' },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        author: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    if (!article) {
      res.status(404).json({ error: 'Bài viết không tồn tại' });
      return;
    }

    // increment view count (fire and forget)
    prisma.blogPost.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    }).catch(() => {});

    res.json(formatArticle(article));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
