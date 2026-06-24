import type { Config } from "@measured/puck";
import Link from 'next/link';
import Image from 'next/image';
import Header from '../layout/Header';
import Footer from '../layout/Footer';
import RealHeroAccordion from '../home/HeroAccordion';
import HomeProductCard from '../ui/HomeProductCard';
import RichTextEditor from './RichTextEditor';
import RealFlashSaleSection from '../home/FlashSaleSection';
import FadeIn from '../ui/FadeIn';

type Props = {
  HeaderBlock: { bgColor: string; textColor: string; menuAlign: "left" | "center" | "right"; menuItems: { label: string; url: string }[]; fontFamily: string; logoText: string };
  FooterBlock: { bgColor: string; textColor: string; aboutText: string; col1Title: string; col1Links: { label: string; url: string }[]; col2Title: string; col2Links: { label: string; url: string }[]; copyright: string; fontFamily: string; logoText: string };
  HeroAccordion: {
    buy_now: string;
    panel1_title: string;
    panel1_sub: string;
    panel1_desc: string;
    panel2_title: string;
    panel2_sub: string;
    panel2_desc: string;
    panel3_title: string;
    panel3_sub: string;
    panel3_desc: string;
  };
  Heading: { title: string; align: "left" | "center" | "right"; bgColor: string; textColor: string; revealDirection?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'none' };
  Text: { content: string; bgColor: string; textColor: string; revealDirection?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'none' };
  ProductGrid: { title: string; subtitle: string; align: "left" | "center" | "right"; bgColor: string; _products?: any[]; revealDirection?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'none' };
  FlashSaleBlock: { limit: number; _products?: any[]; revealDirection?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'none' };
};

const revealDirectionField = {
  type: "select" as const,
  label: "Hiệu ứng trượt (Scroll Reveal)",
  options: [
    { label: "Trượt từ trái sang", value: "left" },
    { label: "Trượt từ phải sang", value: "right" },
    { label: "Trượt từ dưới lên", value: "up" },
    { label: "Trượt từ trên xuống", value: "down" },
    { label: "Phóng to (Scale)", value: "scale" },
    { label: "Không hiệu ứng", value: "none" }
  ]
};

export const config: Config<Props> = {
  components: {
    HeaderBlock: {
      fields: {
        logoText: { type: "text", label: "Chữ Logo (VD: Remak®)" },
        bgColor: { 
          type: "custom",
          render: ({ value, onChange, name }: any) => (
            <div>
              <label className="block text-sm mb-1 text-slate-500">Màu nền Header</label>
              <input type="color" value={value || "#ffffff"} onChange={(e) => onChange(e.target.value)} className="w-full h-10 cursor-pointer" />
            </div>
          )
        },
        textColor: { 
          type: "custom",
          render: ({ value, onChange, name }: any) => (
            <div>
              <label className="block text-sm mb-1 text-slate-500">Màu chữ Menu</label>
              <input type="color" value={value || "#1e293b"} onChange={(e) => onChange(e.target.value)} className="w-full h-10 cursor-pointer" />
            </div>
          )
        },
        fontFamily: {
          type: "select",
          label: "Font chữ Menu",
          options: [
            { label: "Mặc định (Inter)", value: "" },
            { label: "Be Vietnam Pro", value: "font-sans" },
            { label: "Times New Roman", value: "font-serif" },
            { label: "Courier New", value: "font-mono" },
          ]
        },
        menuAlign: {
          type: "radio",
          label: "Căn lề Menu",
          options: [
            { label: "Trái", value: "left" },
            { label: "Giữa", value: "center" },
            { label: "Phải", value: "right" },
          ],
        },
        menuItems: {
          type: "array",
          label: "Danh sách Menu (BẤM VÀO ĐỂ SỬA CHỮ)",
          getItemSummary: (item) => item.label || "Menu mới",
          arrayFields: {
            label: { type: "text", label: "Tên Menu" },
            url: { type: "text", label: "Đường dẫn (Link)" }
          }
        }
      },
      defaultProps: {
        logoText: "Remak®",
        bgColor: "bg-white/95 dark:bg-[#020617]/95",
        textColor: "text-gray-700 dark:text-slate-300",
        fontFamily: "",
        menuAlign: "center",
        menuItems: [
          { label: "Trang chủ", url: "/" },
          { label: "Sản phẩm", url: "/san-pham" },
          { label: "Giải pháp", url: "/giai-phap" },
          { label: "Dự án", url: "/du-an" },
          { label: "Tin tức", url: "/tin-tuc" },
          { label: "Liên hệ", url: "/lien-he" }
        ]
      },
      render: ({ bgColor, textColor, menuAlign, menuItems, fontFamily, logoText }) => {
        return (
          <div className="w-full relative">
            <Header 
              isAuthenticated={false} 
              isAdmin={false} 
              settings={{}} 
              bgColor={bgColor} 
              textColor={textColor} 
              menuAlign={menuAlign} 
              menuItems={menuItems} 
            />
          </div>
        );
      }
    },
    FooterBlock: {
      fields: {
        logoText: { type: "text", label: "Chữ Logo Footer" },
        bgColor: { 
          type: "custom",
          render: ({ value, onChange, name }: any) => (
            <div>
              <label className="block text-sm mb-1 text-slate-500">Màu nền Footer</label>
              <input type="color" value={value || "#0f172a"} onChange={(e) => onChange(e.target.value)} className="w-full h-10 cursor-pointer" />
            </div>
          )
        },
        textColor: { 
          type: "custom",
          render: ({ value, onChange, name }: any) => (
            <div>
              <label className="block text-sm mb-1 text-slate-500">Màu chữ Footer</label>
              <input type="color" value={value || "#cbd5e1"} onChange={(e) => onChange(e.target.value)} className="w-full h-10 cursor-pointer" />
            </div>
          )
        },
        fontFamily: {
          type: "select",
          label: "Font chữ Footer",
          options: [
            { label: "Mặc định (Inter)", value: "" },
            { label: "Be Vietnam Pro", value: "font-sans" },
            { label: "Times New Roman", value: "font-serif" },
            { label: "Courier New", value: "font-mono" },
          ]
        },
        aboutText: { type: "textarea", label: "Giới thiệu công ty" },
        col1Title: { type: "text", label: "Tiêu đề cột 1" },
        col1Links: { type: "array", label: "Links cột 1", getItemSummary: (item) => item.label || "Link mới", arrayFields: { label: { type: "text", label: "Tên link" }, url: { type: "text", label: "Đường dẫn" } } },
        col2Title: { type: "text", label: "Tiêu đề cột 2" },
        col2Links: { type: "array", label: "Links cột 2", getItemSummary: (item) => item.label || "Link mới", arrayFields: { label: { type: "text", label: "Tên link" }, url: { type: "text", label: "Đường dẫn" } } },
        copyright: { type: "text", label: "Copyright (dưới cùng)" }
      },
      defaultProps: {
        logoText: "Remak®",
        bgColor: "bg-slate-900",
        textColor: "text-slate-300",
        aboutText: "Nhà sản xuất và phân phối vật liệu tiêu âm, cách âm, cách nhiệt, bảo ôn hàng đầu Việt Nam.",
        col1Title: "Liên kết",
        col1Links: [
          { label: "Sản phẩm", url: "/san-pham" },
          { label: "Tin tức", url: "/tin-tuc" }
        ],
        col2Title: "Chính sách",
        col2Links: [
          { label: "Chính sách bảo mật", url: "#" },
          { label: "Điều khoản sử dụng", url: "#" }
        ],
        copyright: "© 2026 Remak Việt Nam. All rights reserved.",
        fontFamily: ""
      },
      render: ({ bgColor, textColor, aboutText, col1Title, col1Links, col2Title, col2Links, copyright, logoText }) => {
        return (
          <div className="w-full relative">
            <Footer 
              settings={{}} 
              bgColor={bgColor} 
              textColor={textColor} 
              aboutText={aboutText} 
              col1Title={col1Title} 
              col1Links={col1Links} 
              col2Title={col2Title} 
              col2Links={col2Links} 
              copyright={copyright} 
            />
          </div>
        );
      }
    },
    HeroAccordion: {
      fields: {
        buy_now: { type: "text", label: "Chữ trên nút (VD: Khám Phá Ngay)" },
        panel1_title: { type: "text", label: "Panel 1: Tiêu đề chính" },
        panel1_sub: { type: "text", label: "Panel 1: Tiêu đề phụ" },
        panel1_desc: {
          type: "custom",
          render: ({ value, onChange }: any) => <RichTextEditor value={value} onChange={onChange} />
        },
        panel2_title: { type: "text", label: "Panel 2: Tiêu đề chính" },
        panel2_sub: { type: "text", label: "Panel 2: Tiêu đề phụ" },
        panel2_desc: {
          type: "custom",
          render: ({ value, onChange }: any) => <RichTextEditor value={value} onChange={onChange} />
        },
        panel3_title: { type: "text", label: "Panel 3: Tiêu đề chính" },
        panel3_sub: { type: "text", label: "Panel 3: Tiêu đề phụ" },
        panel3_desc: {
          type: "custom",
          render: ({ value, onChange }: any) => <RichTextEditor value={value} onChange={onChange} />
        }
      },
      defaultProps: {
        buy_now: "Khám Phá Ngay",
        panel1_title: "Cách Âm Đỉnh Cao",
        panel1_sub: "Vật Liệu Kiến Trúc",
        panel1_desc: "Giải pháp triệt tiêu tiếng ồn hoàn hảo cho các không gian cần sự tĩnh lặng tuyệt đối như phòng thu, rạp phim, và nhà ở cao cấp.",
        panel2_title: "Tiêu Âm Thẩm Mỹ",
        panel2_sub: "Nghệ Thuật Âm Học",
        panel2_desc: "Gỗ tiêu âm đục lỗ, xẻ rãnh với vân gỗ tự nhiên sang trọng, mang lại chất lượng âm thanh hoàn mỹ và nét đẹp kiến trúc.",
        panel3_title: "Cách Nhiệt Toàn Diện",
        panel3_sub: "Bảo Vệ Công Trình",
        panel3_desc: "Bảo vệ công trình khỏi sự khắc nghiệt của thời tiết với xốp XPS, PE Foam và túi khí cách nhiệt, tiết kiệm năng lượng tối đa."
      },
      render: ({ buy_now, panel1_title, panel1_sub, panel1_desc, panel2_title, panel2_sub, panel2_desc, panel3_title, panel3_sub, panel3_desc }) => {
        const dummyTexts = {
          buy_now: buy_now || 'Khám Phá Ngay',
          panel1_title: panel1_title || 'Cách Âm Đỉnh Cao',
          panel1_sub: panel1_sub || 'Vật Liệu Kiến Trúc',
          panel1_desc: panel1_desc || 'Giải pháp triệt tiêu tiếng ồn hoàn hảo...',
          panel2_title: panel2_title || 'Tiêu Âm Thẩm Mỹ',
          panel2_sub: panel2_sub || 'Nghệ Thuật Âm Học',
          panel2_desc: panel2_desc || 'Gỗ tiêu âm đục lỗ...',
          panel3_title: panel3_title || 'Cách Nhiệt Toàn Diện',
          panel3_sub: panel3_sub || 'Bảo Vệ Công Trình',
          panel3_desc: panel3_desc || 'Bảo vệ công trình khỏi sự khắc nghiệt...'
        };
        return (
          <div className="w-full relative">
            <RealHeroAccordion texts={dummyTexts} />
          </div>
        );
      }
    },
    ProductGrid: {
      fields: {
        subtitle: { type: "text" },
        title: { type: "text" },
        align: {
          type: "radio",
          options: [
            { label: "Trái", value: "left" },
            { label: "Giữa", value: "center" },
            { label: "Phải", value: "right" },
          ],
        },
        bgColor: { type: "text", label: "Màu nền (Mã HEX/Tailwind)" },
        revealDirection: revealDirectionField
      },
      defaultProps: {
        subtitle: "BỘ SƯU TẬP NỔI BẬT",
        title: "Sản Phẩm Của Chúng Tôi",
        align: "center",
        bgColor: "bg-zinc-50 dark:bg-[#111]",
        revealDirection: "down"
      },
      render: ({ subtitle, title, align, bgColor, _products, revealDirection }: any) => {
        const alignClass = align === 'center' ? 'text-center items-center mx-auto' : align === 'right' ? 'text-right items-end ml-auto' : 'text-left items-start mr-auto';
        const flexJustifyClass = align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start';

        const pricedProducts = (_products || []).filter((p: any) => p.price && Number(p.price) > 0);

        return (
          <FadeIn direction={revealDirection || "down"}>
            <section className={`py-24 ${bgColor || 'bg-zinc-50 dark:bg-[#111]'}`}>
              <div className="container mx-auto px-6 max-w-[1400px]">
                <div className={`flex flex-col mb-16 gap-6 ${flexJustifyClass}`}>
                  <div className={`max-w-2xl flex flex-col ${alignClass}`}>
                    <h2 className="text-sm font-bold tracking-[0.2em] text-brand-green uppercase mb-3">{subtitle}</h2>
                    <h3 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">{title}</h3>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {pricedProducts.length > 0 ? (
                    pricedProducts.map((p: any) => {
                      const img = p.images?.[0] ?? 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600';
                      const price = p.price ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(p.price) : null;
                      const origPrice = p.originalPrice && p.originalPrice > p.price ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(p.originalPrice) : null;
                      const disc = p.discountPercent ?? (origPrice ? Math.round((1 - p.price / (p.originalPrice ?? 1)) * 100) : null);
                      
                      return (
                        <HomeProductCard 
                          key={p.id} 
                          p={p} 
                          img={img} 
                          price={price} 
                          origPrice={origPrice} 
                          disc={disc} 
                          unit={p.unit || p.attributes?.unit} 
                        />
                      );
                    })
                  ) : (
                    [1, 2, 3, 4].map(i => (
                      <div key={i} className="aspect-[3/4] bg-slate-200 dark:bg-slate-800 rounded-sm relative overflow-hidden group">
                        <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-bold">Chưa có dữ liệu</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </FadeIn>
        );
      },
    },
    Heading: {
      fields: {
        title: { type: "text" },
        align: {
          type: "radio",
          options: [
            { label: "Trái", value: "left" },
            { label: "Giữa", value: "center" },
            { label: "Phải", value: "right" },
          ],
        },
        bgColor: { type: "text", label: "Màu nền (VD: #f8fafc hoặc bg-slate-50)" },
        textColor: { type: "text", label: "Màu chữ (VD: #0f172a hoặc text-slate-900)" },
        revealDirection: revealDirectionField
      },
      defaultProps: {
        title: "Sản phẩm nổi bật",
        align: "center",
        bgColor: "",
        textColor: "",
        revealDirection: "right"
      },
      render: ({ title, align, bgColor, textColor, revealDirection }) => {
        const bgStyle = bgColor && bgColor.startsWith('#') ? { backgroundColor: bgColor } : {};
        const bgClass = bgColor && !bgColor.startsWith('#') ? bgColor : '';
        const textStyle = textColor && textColor.startsWith('#') ? { color: textColor } : {};
        const textClass = textColor && !textColor.startsWith('#') ? textColor : 'text-slate-900 dark:text-white';

        return (
          <FadeIn direction={revealDirection || "right"}>
            <div className={`py-12 px-6 ${align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"} ${bgClass}`} style={bgStyle}>
              <h2 className={`text-3xl md:text-5xl font-black tracking-tight ${textClass}`} style={textStyle}>
                {title}
              </h2>
            </div>
          </FadeIn>
        );
      }
    },
    Text: {
      fields: {
        content: {
          type: "custom",
          render: ({ value, onChange }: any) => {
            return <RichTextEditor value={value} onChange={onChange} />;
          }
        },
        bgColor: { type: "text", label: "Màu nền" },
        textColor: { type: "text", label: "Màu chữ" },
        revealDirection: revealDirectionField
      },
      defaultProps: {
        content: "<p>Nội dung văn bản mô tả...</p>",
        bgColor: "",
        textColor: "",
        revealDirection: "left"
      },
      render: ({ content, bgColor, textColor, revealDirection }) => {
        const bgStyle = bgColor && bgColor.startsWith('#') ? { backgroundColor: bgColor } : {};
        const bgClass = bgColor && !bgColor.startsWith('#') ? bgColor : '';
        const textStyle = textColor && textColor.startsWith('#') ? { color: textColor } : {};
        const textClass = textColor && !textColor.startsWith('#') ? textColor : 'text-slate-700 dark:text-slate-300';

        return (
          <FadeIn direction={revealDirection || "left"}>
            <div className={`py-8 px-6 ${bgClass}`} style={bgStyle}>
              <div className="max-w-4xl mx-auto">
                <div 
                  className={`leading-relaxed text-lg whitespace-pre-wrap ${textClass}`} 
                  style={textStyle}
                  dangerouslySetInnerHTML={{ __html: content || "" }}
                />
              </div>
            </div>
          </FadeIn>
        );
      }
    },
    FlashSaleBlock: {
      fields: {
        limit: { type: "number", label: "Số lượng sản phẩm hiển thị tối đa" },
        revealDirection: revealDirectionField
      },
      defaultProps: {
        limit: 8,
        revealDirection: "right"
      },
      render: ({ limit, _products, revealDirection }: any) => {
        return (
          <FadeIn direction={revealDirection || "right"}>
            <RealFlashSaleSection products={_products || []} />
          </FadeIn>
        );
      }
    },
  },
};
