import { notFound, redirect } from 'next/navigation';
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
    const label = slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    return { title: label };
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

  const cookieStore = await cookies();
  const isVisitorPreview = cookieStore.has('visitor_preview');
  const token = cookieStore.get('admin_token')?.value || '';
  const isAdmin = !isVisitorPreview && !!token;

  const page = await getPageData(slug);

  if (!page) {
    if (isAdmin) {
      redirect(`/${slug}?edit=true`);
    }
    // Visitor: show placeholder instead of 404
    const label = slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0a0a0a]">
        <div className="text-center px-6">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-200 mb-2">{label}</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Trang đang được cập nhật nội dung.</p>
          <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-400 hover:underline">
            ← Về trang chủ
          </a>
        </div>
      </main>
    );
  }

  // Don't show draft pages to normal users
  if (page.status !== 'published' && !isAdmin) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0a0a0a]">
        <div className="text-center px-6">
          <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-200 mb-2">{page.title}</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Trang đang được cập nhật nội dung.</p>
          <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-400 hover:underline">
            ← Về trang chủ
          </a>
        </div>
      </main>
    );
  }

  // Redirect /home to / to prevent duplicate content
  if (slug === 'home' && !isEditMode) {
    redirect('/');
  }

  let products: Product[] = [];
  try {
    const r = await getProducts({ featured: true, limit: 8 });
    products = r?.data ?? [];
  } catch { /* silent */ }

  let puckData: any = { 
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
    // Inject valid default content if empty — use exact props from config.tsx defaultProps
    if (!puckData.content || puckData.content.length === 0) {
      puckData = {
        content: [
          {
            type: "HeaderBlock",
            props: {
              logoText: "Remak®",
              bgColor: "bg-white/95 dark:bg-[#020617]/95",
              textColor: "text-gray-700 dark:text-slate-300",
              fontFamily: "",
              menuAlign: "center",
              menuItems: [
                { label: "Trang chủ", url: "/" },
                { label: "Sản phẩm", url: "/san-pham" },
                { label: "Liên hệ", url: "/lien-he" }
              ],
              id: "default-header"
            }
          },
          {
            type: "Heading",
            props: {
              title: page.title,
              align: "center",
              bgColor: "",
              textColor: "",
              id: "default-heading"
            }
          },
          {
            type: "Text",
            props: {
              content: "<p>Thêm nội dung bằng cách kéo thả các khối ở bên trái vào đây.</p>",
              bgColor: "",
              textColor: "",
              id: "default-text"
            }
          },
          {
            type: "FooterBlock",
            props: {
              logoText: "Remak®",
              bgColor: "bg-slate-900",
              textColor: "text-slate-300",
              aboutText: "Nhà sản xuất và phân phối vật liệu tiêu âm, cách âm, cách nhiệt hàng đầu Việt Nam.",
              col1Title: "Liên kết",
              col1Links: [{ label: "Sản phẩm", url: "/san-pham" }],
              col2Title: "Chính sách",
              col2Links: [{ label: "Chính sách bảo mật", url: "#" }],
              copyright: "© 2026 Remak Việt Nam. All rights reserved.",
              fontFamily: "",
              id: "default-footer"
            }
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

  // In view mode: strip HeaderBlock & FooterBlock — LayoutShell already renders them globally.
  const viewData = {
    ...puckData,
    content: (puckData.content ?? []).filter(
      (b: any) => b.type !== 'HeaderBlock' && b.type !== 'FooterBlock'
    ),
  };

  const frontendConfig = {
    ...config,
    components: {
      ...config.components,
      ProductGrid: {
        ...config.components.ProductGrid,
        render: (props: any) =>
          config.components.ProductGrid.render({ ...props, _products: products } as any),
      },
      FlashSaleBlock: {
        ...config.components.FlashSaleBlock,
        render: (props: any) =>
          config.components.FlashSaleBlock.render({ ...props, _products: [] } as any),
      },
    }
  };

  return (
    <main className="bg-white dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 selection:bg-brand-green selection:text-white min-h-screen">
      <Render config={frontendConfig as any} data={viewData} />
    </main>
  );
}
