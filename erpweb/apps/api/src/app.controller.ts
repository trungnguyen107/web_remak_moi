import { Controller, Post, Body, Get, Query, Param } from '@nestjs/common';
import { prisma } from '@remak/database';

@Controller()
export class AppController {
  @Get('products')
  async getProducts(@Query('q') query?: string, @Query('category') category?: string) {
    // Query from actual database instead of hardcoded array
    const whereClause: any = { is_active: true };
    
    if (query) {
      whereClause.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { short_description: { contains: query, mode: 'insensitive' } },
        { category: { name: { contains: query, mode: 'insensitive' } } }
      ];
    }
    
    if (category) {
      whereClause.category = { slug: category };
    }

    const dbProducts = await prisma.products.findMany({
      where: whereClause,
      include: {
        category: true,
        images_rel: {
          orderBy: { displayOrder: 'asc' }
        }
      }
    });

    // Format the response to match the expected structure
    const products = dbProducts.map((p: any) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.price),
      originalPrice: p.original_price ? Number(p.original_price) : undefined,
      images: p.images_rel?.length > 0 
        ? p.images_rel.map((img: any) => ({ image_url: img.image_url }))
        : p.images ? JSON.parse(p.images as any) : [],
      category: {
        name: p.category?.name,
        slug: p.category?.slug
      },
      description: p.description,
      shortDescription: p.short_description
    }));

    return products;
  }

  @Get('products/:slug')
  async getProductBySlug(@Param('slug') slug: string) {
    const product = await prisma.products.findUnique({
      where: { slug },
      include: {
        category: true,
        images_rel: {
          orderBy: { displayOrder: 'asc' }
        },
        variants: true
      }
    });

    if (!product) {
      return { error: 'Product not found' };
    }

    // Format the response to match the expected structure
    return {
      id: product.id,
      title: product.name,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      base_price: Number(product.price),
      originalPrice: product.original_price ? Number(product.original_price) : undefined,
      category: {
        name: product.category?.name
      },
      description: product.description,
      content: product.description, // Using description as content for now
      images: product.images_rel?.length > 0 
        ? product.images_rel.map((img: any) => ({ image_url: img.image_url }))
        : product.images ? JSON.parse(product.images as any) : [],
      shortDescription: product.short_description
    };
  }

  @Get('articles')
  async getArticles() {
    const dbArticles = await prisma.blogPosts.findMany({
      where: { status: 'published' },
      include: {
        category: true
      },
      orderBy: { published_at: 'desc' }
    });

    return dbArticles.map((a: any) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      content: a.content,
      excerpt: a.excerpt,
      publishedAt: a.published_at,
      category: {
        name: a.category?.name,
        slug: a.category?.slug
      }
    }));
  }

  @Get('articles/:slug')
  async getArticleBySlug(@Param('slug') slug: string) {
    const article = await prisma.blogPosts.findUnique({
      where: { slug, status: 'published' },
      include: {
        category: true
      }
    });

    if (!article) {
      return { error: 'Article not found' };
    }

    return {
      id: article.id,
      title: article.title,
      slug: article.slug,
      createdAt: article.published_at || article.created_at,
      coverImage: article.featured_image_url,
      content: article.content
    };
  }

  @Get('projects')
  async getProjects() {
    return [
      { id: 1, title: 'Dự án cách âm nhà máy VinFast', slug: 'du-an-vinfast', coverImage: '/vinfast.png' }
    ];
  }

  @Get('projects/:slug')
  async getProjectBySlug(@Param('slug') slug: string) {
    return { id: 1, title: 'Dự án VinFast', slug };
  }

  @Post('contact')
  async handleContact(@Body() body: any) {
    return { success: true, id: 999 };
  }
}