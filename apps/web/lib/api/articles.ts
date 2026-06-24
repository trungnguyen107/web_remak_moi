import { apiFetch } from './client';

export interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  category: { id: number; name: string; slug: string } | null;
  author: { id: number; fullName: string; avatarUrl: string | null } | null;
  status: string;
  publishedAt: string | null;
  viewCount: number;
  metaTitle: string | null;
  metaDescription: string | null;
}

export interface ArticlesResponse {
  data: Article[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export function getArticles(params?: {
  category?: string;
  page?: number;
  limit?: number;
}): Promise<ArticlesResponse> {
  const qs = new URLSearchParams();
  if (params?.category) qs.set('category', params.category);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString();
  return apiFetch<ArticlesResponse>(`/articles${query ? '?' + query : ''}`);
}

export function getArticleBySlug(slug: string): Promise<Article> {
  return apiFetch<Article>(`/articles/${slug}`);
}

export function getCategories(): Promise<any[]> {
  return apiFetch<any[]>('/articles/categories');
}

