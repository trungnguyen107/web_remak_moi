import ProductTable from './ProductTable';
import { getProducts } from '../../../../lib/api/products';

export const revalidate = 0;

export default async function AdminProductsPage() {
  let products: any[] = [];
  try {
    const result = await getProducts({ limit: 100 });
    products = result.data.map((p: any) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      images: p.images,          // array from API (already parsed)
      category: p.category?.name || 'Chưa phân loại',
      sku: p.sku,
      inStock: p.stockQuantity > 0,
      erp_item_code: p.erp_item_code ?? null,
    }));
  } catch (error) {
    console.error('AdminProductsPage: failed to fetch products', error);
  }

  return <ProductTable initialProducts={products} />;
}
