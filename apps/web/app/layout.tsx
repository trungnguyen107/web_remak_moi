import type { Metadata } from "next";
import { Inter, Be_Vietnam_Pro, Playfair_Display, Instrument_Serif } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { I18nProvider } from "./components/I18nProvider";
import LayoutShell from "./LayoutShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
});

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});


export const metadata: Metadata = {
  metadataBase: new URL('https://tieuam.com'),
  title: {
    default: "Remak® | Vật Liệu Cách Âm, Cách Nhiệt, Tiêu Âm - tieuam.com",
    template: "%s | Remak® tieuam.com",
  },
  description: "Remak® chuyên sản xuất & phân phối: Bông Khoáng Rockwool, Bông Thủy Tinh Glasswool, Gỗ Tiêu Âm, Mút Tiêu Âm, Xốp XPS, Cao Su Bảo Ôn. Giao hàng toàn quốc. Tư vấn 0936.106.338.",
  keywords: [
    "vật liệu cách âm", "vật liệu cách nhiệt", "tiêu âm", "bảo ôn",
    "bông khoáng Rockwool", "bông thủy tinh Glasswool", "gỗ tiêu âm",
    "mút tiêu âm", "xốp XPS", "cao su bảo ôn", "remak", "tieuam.com"
  ],
  authors: [{ name: "Remak Vietnam", url: "https://tieuam.com" }],
  creator: "Remak Vietnam",
  publisher: "Công Ty Cổ Phần Xây Dựng Và Nội Thất Remak",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: {
    title: "Remak® | Vật Liệu Cách Âm, Cách Nhiệt, Tiêu Âm",
    description: "Nhà sản xuất và phân phối vật liệu cách âm, cách nhiệt, tiêu âm hàng đầu Việt Nam. Bông Rockwool, Glasswool, Gỗ tiêu âm, Mút tiêu âm.",
    url: "https://tieuam.com",
    siteName: "Remak Vietnam",
    type: "website",
    locale: "vi_VN",
    images: [{
      url: "https://lh3.googleusercontent.com/9x66H6Vcr60VgrrNCO_JTdWZhxLJ9FNSSXTHNV1z3BkDdL6PF6lhZouDgYTz9hZ3-LDvVPaMWb7oWMBsZGm2mR9a97ZWbCCfQkMewIEj0JX1NbzU8vbX34XTFYb3sJ2OOZKoKM3b=w336-h80-no",
      width: 336, height: 80, alt: "Remak Vietnam Logo"
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Remak® | Vật Liệu Cách Âm, Cách Nhiệt, Tiêu Âm",
    description: "Nhà sản xuất và phân phối vật liệu cách âm, cách nhiệt hàng đầu Việt Nam.",
  },
  alternates: { canonical: "https://tieuam.com" },
  verification: { google: "" },
};

import { cookies } from "next/headers";

const ORG_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Công Ty Cổ Phần Xây Dựng Và Nội Thất Remak",
  alternateName: "Remak Vietnam",
  url: "https://tieuam.com",
  logo: "https://lh3.googleusercontent.com/9x66H6Vcr60VgrrNCO_JTdWZhxLJ9FNSSXTHNV1z3BkDdL6PF6lhZouDgYTz9hZ3-LDvVPaMWb7oWMBsZGm2mR9a97ZWbCCfQkMewIEj0JX1NbzU8vbX34XTFYb3sJ2OOZKoKM3b=w336-h80-no",
  description: "Nhà sản xuất và phân phối vật liệu cách âm, cách nhiệt, tiêu âm hàng đầu Việt Nam",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Lô 10, KCN Lại Yên",
    addressLocality: "Hoài Đức",
    addressRegion: "Hà Nội",
    addressCountry: "VN",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+84-936-106-338",
    contactType: "sales",
    availableLanguage: ["Vietnamese"],
  },
  sameAs: ["https://tieuam.com", "https://remak.vn"],
};

function jwtPayload(token: string | undefined): Record<string, any> | null {
  if (!token) return null;
  try {
    const [, part] = token.split('.');
    const data = JSON.parse(Buffer.from(part, 'base64url').toString('utf-8'));
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch { return null; }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  // visitor_preview cookie (30s TTL) is set by /api/preview-site so admin can
  // browse the storefront exactly as a visitor without logging out
  const isVisitorPreview = cookieStore.has("visitor_preview");
  const isAdmin = !isVisitorPreview && cookieStore.has("admin_token");
  const customerToken = cookieStore.get("customer_token")?.value;
  const customerPayload = jwtPayload(customerToken);
  // Only consider customer as authenticated for public storefront Header
  // Admin login alone should NOT show "logged in" on the customer-facing UI
  const isAuthenticated = !!customerPayload;
  const customerName = (customerPayload?.fullName as string | undefined) || null;

  let settings: Record<string, string> = {};
  try {
    const res = await fetch('http://localhost:4000/api/settings', { cache: 'no-store' });
    if (res.ok) settings = await res.json();
  } catch { /* silent */ }

  let headerProps = {};
  let footerProps = {};
  if (settings.home_builder_data) {
    try {
      const data = JSON.parse(settings.home_builder_data);
      const headerBlock = data?.content?.find((b: any) => b.type === 'HeaderBlock');
      if (headerBlock?.props) headerProps = headerBlock.props;
      const footerBlock = data?.content?.find((b: any) => b.type === 'FooterBlock');
      if (footerBlock?.props) footerProps = footerBlock.props;
    } catch {}
  }

  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${inter.variable} ${beVietnamPro.variable} ${playfair.variable} ${instrument.variable} h-full antialiased scroll-smooth`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground transition-colors">
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){var t=localStorage.getItem('theme');var d=window.matchMedia('(prefers-color-scheme:dark)').matches;if(t==='dark'||(t===null&&d)){document.documentElement.classList.add('dark')}})()`,
          }}
        />
        <Script
          id="org-jsonld"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSONLD) }}
        />
        <I18nProvider>
          <LayoutShell
            isAuthenticated={isAuthenticated}
            isAdmin={isAdmin}
            customerName={customerName}
            settings={settings}
            headerProps={headerProps}
            footerProps={footerProps}
          >
            <div className="page-transition">
              {children}
            </div>
          </LayoutShell>
        </I18nProvider>
      </body>
    </html>
  );
}
