import { apiFetch } from './client';

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  price: number;
  originalPrice: number | null;
  discountPercent?: number | null;
  images: string[];
  category: { id: number; name: string; slug: string } | null;
  brand: { id: number; name: string; slug: string } | null;
  description: string;
  shortDescription: string | null;
  specifications: any;
  isFeatured: boolean;
  isActive: boolean;
  avgRating: number;
  reviewCount: number;
  viewCount: number;
  stockQuantity: number;
  variants: any[];
  reviews: any[];
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords?: string | null;
  attributes?: any;
  unit?: string | null;
}

export interface ProductsResponse {
  data: Product[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export function getProducts(params?: {
  q?: string;
  category?: string;
  page?: number;
  limit?: number;
  featured?: boolean;
}): Promise<ProductsResponse> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.category) qs.set('category', params.category);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  if (params?.featured) qs.set('featured', 'true');
  const query = qs.toString();
  return apiFetch<ProductsResponse>(`/products${query ? '?' + query : ''}`);
}

export function getProductBySlug(slug: string): Promise<Product> {
  return apiFetch<Product>(`/products/${slug}`);
}

export function getFlashSaleProducts(limit = 8): Promise<Product[]> {
  return apiFetch<Product[]>(`/products/flash-sale?limit=${limit}`);
}
