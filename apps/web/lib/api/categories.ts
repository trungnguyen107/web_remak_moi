import { apiFetch } from './client';

export interface Category {
  id: number;
  name: string;
  slug: string;
  iconUrl: string | null;
  imageUrl: string | null;
  description: string | null;
  parentId: number | null;
  displayOrder: number;
  productCount: number;
}

export function getCategories(): Promise<Category[]> {
  return apiFetch<Category[]>('/categories');
}

export function getCategoryBySlug(slug: string): Promise<Category & { subcategories: Category[] }> {
  return apiFetch(`/categories/${slug}`);
}
