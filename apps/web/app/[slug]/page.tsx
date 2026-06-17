import { notFound } from 'next/navigation';
import { Render } from "@measured/puck";
import { config } from "../components/puck/config";
import "@measured/puck/puck.css";
import LiveEditor from "../components/puck/LiveEditor";
import { cookies } from "next/headers";
import { getProducts, type Product } from '../../lib/api/products';
import type { Metadata, ResolvingMetadata } from 'next';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getPageData(slug: string) {
  try {
    const res = await fetch(`${API_BASE}/pages/${slug}`, {
      cache: 'no-store'
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const slug = (await params).slug;
  const page = await getPageData(slug);
  
  if (!page) {
    return { title: 'Not Found' };
  }

  return {
    title: page.meta_title || page.title,
    description: page.meta_description || '',
  };
}

export default async function DynamicPage({ params, searchParams }: { params: Promise<{ slug: string }>, searchParams: Promise<{ edit?: string }> }) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const slug = resolvedParams.slug;
  const isEditMode = resolvedSearchParams?.edit === 'true';

  const page = await getPageData(slug);

  // If page does not exist in DB, or is draft (unless admin editing)
  if (!page) {
    notFound();
  }

  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value || '';
  const isAdmin = !!token;

  // Don't show draft pages to normal users
  if (page.status !== 'published' && !isAdmin) {
    notFound();
  }

  let products: Product[] = [];
  try {
    const r = await getProducts({ featured: true, limit: 8 });
    products = r?.data ?? [];
  } catch { /* silent */ }

  let puckData = { 
    content: [], 
    root: {} 
  };

  if (page.puck_data) {
    try {
      puckData = typeof page.puck_data === 'string' ? JSON.parse(page.puck_data) : page.puck_data;
    } catch {}
  }

  // 1. EDIT MODE
  if (isEditMode && isAdmin) {
    // Inject default content if empty
    if (!puckData.content || puckData.content.length === 0) {
      puckData = {
        content: [
          {
            type: "HeaderBlock",
            props: { bgColor: "bg-white/95 dark:bg-[#020617]/95", textColor: "text-gray-700 dark:text-slate-300", menuAlign: "center", id: "default-header" }
          },
          {
            type: "HeroAccordion",
            props: {
              title: page.title.toUpperCase(),
              subtitle: "Trang Tĩnh",
              text: "Chỉnh sửa nội dung trang tĩnh này bằng cách kéo thả các khối dữ liệu vào đây.",
              bgImage: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1920",
              overlayOpacity: 60,
              id: "default-hero"
            }
          },
          {
            type: "FooterBlock",
            props: { bgColor: "bg-slate-900", textColor: "text-slate-300", id: "default-footer" }
          }
        ],
        root: {}
      };
    }
    return <LiveEditor initialData={puckData} products={products} token={token} pageSlug={slug} />;
  }

  // 2. VIEW MODE
  if (!puckData.content || puckData.content.length === 0) {
    // Trống nội dung
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0a0a0a]">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">{page.title}</h1>
          <p className="text-slate-500">Trang này đang được cập nhật nội dung.</p>
        </div>
      </main>
    );
  }

  // Inject frontend config overrides for custom components (like ProductGrid)
  const frontendConfig = {
    ...config,
    components: {
      ...config.components,
      ProductGrid: {
        ...config.components.ProductGrid,
        render: (props: any) => {
          // You can extract the render logic for ProductGrid into a shared component 
          // or just pass products. For brevity we attach it like LiveEditor does, 
          // and let the config handle it (or use a dedicated Frontend component if preferred).
          return config.components.ProductGrid.render({ ...props, _products: products } as any);
        }
      }
    }
  };

  return (
    <main className="bg-white dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 selection:bg-brand-green selection:text-white min-h-screen">
      <Render config={frontendConfig as any} data={puckData} />
    </main>
  );
}
