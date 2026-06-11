import Link from 'next/link';
import ProductCard from '../components/ui/ProductCard';
import { getProducts } from '../../lib/api/products';

export const revalidate = 0;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  let products: any[] = [];
  let total = 0;
  try {
    const result = await getProducts({ q: q || '', limit: 40 });
    products = result.data;
    total = result.meta.total;
  } catch {
    /* API down — empty state */
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <h1 className="text-2xl font-bold text-slate-900 mb-2 font-heading">
          Kết quả tìm kiếm: <span className="text-brand-green">"{q}"</span>
        </h1>
        <p className="text-slate-500 mb-8">Tìm thấy {total} sản phẩm phù hợp</p>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🔍</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Không tìm thấy vật liệu phù hợp</h3>
            <p className="text-slate-500 mb-6">
              Thử thay đổi từ khóa hoặc tìm kiếm theo danh mục (Cách âm, Cách nhiệt...)
            </p>
            <Link
              href="/san-pham"
              className="inline-flex items-center justify-center px-6 py-2 border border-brand-green text-brand-green rounded-full font-medium hover:bg-brand-green hover:text-white transition-colors"
            >
              Xem tất cả sản phẩm
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
