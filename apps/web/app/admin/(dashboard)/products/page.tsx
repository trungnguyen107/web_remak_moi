import ProductTable from './ProductTable';
import { cookies } from 'next/headers';

const API_BASE = process.env.API_URL || 'http://localhost:4000/api';

export const revalidate = 0;

export default async function AdminProductsPage() {
  let products: any[] = [];
  try {
    const token = (await cookies()).get('admin_token')?.value || '';
    const res = await fetch(`${API_BASE}/products/admin/list?limit=200`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (res.ok) {
      const result = await res.json();
      products = (result.data || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        images: p.images,
        variants: p.variants || [],
        category: p.category?.name || 'Chưa phân loại',
        sku: p.sku,
        inStock: p.stockQuantity > 0,
        isActive: p.isActive ?? p.is_active ?? true,
        isFeatured: p.isFeatured ?? p.is_featured ?? false,
        meta_title: p.metaTitle || p.meta_title,
        meta_description: p.metaDescription || p.meta_description,
      }));
    }
  } catch (error) {
    console.error('AdminProductsPage: failed to fetch products', error);
  }

  return <ProductTable initialProducts={products} />;
}
