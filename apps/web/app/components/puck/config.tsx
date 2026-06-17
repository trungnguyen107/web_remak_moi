import type { Config } from "@measured/puck";
import Link from 'next/link';
import Image from 'next/image';

type Props = {
  HeaderBlock: { bgColor: string; textColor: string; menuAlign: "left" | "center" | "right"; menuItems: { label: string; url: string }[]; fontFamily: string };
  FooterBlock: { bgColor: string; textColor: string; aboutText: string; col1Title: string; col1Links: { label: string; url: string }[]; col2Title: string; col2Links: { label: string; url: string }[]; copyright: string };
  HeroAccordion: { title: string; subtitle: string; text: string; bgImage: string; overlayOpacity: number };
  Heading: { title: string; align: "left" | "center" | "right"; bgColor: string; textColor: string };
  Text: { content: string; bgColor: string; textColor: string };
  ProductGrid: { title: string; subtitle: string; align: "left" | "center" | "right"; bgColor: string };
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
          { label: "Liên hệ", url: "/lien-he" }
        ]
      },
      render: ({ bgColor, textColor, menuAlign, menuItems, fontFamily, logoText }) => {
        return (
          <div className="w-full relative pointer-events-none opacity-80" style={{ pointerEvents: 'none' }}>
            <div className={`h-16 flex items-center justify-between px-4 border-b ${bgColor || 'bg-white'}`} style={bgColor?.startsWith('#') ? {backgroundColor: bgColor} : {}}>
              <div className="font-bold text-xl text-brand-green italic">{logoText || "Remak®"}</div>
              <div className={`hidden md:flex gap-6 font-bold uppercase tracking-wide text-sm ${fontFamily || ''} ${menuAlign === 'center' ? 'mx-auto' : menuAlign === 'right' ? 'ml-auto mr-4' : 'mr-auto ml-10'} ${textColor || 'text-slate-800'}`} style={textColor?.startsWith('#') ? {color: textColor} : {}}>
                {(menuItems || []).map((item, i) => (
                  <span key={i}>{item.label}</span>
                ))}
              </div>
              <div className="flex gap-4">
                <div className="w-6 h-6 rounded-full bg-slate-200"></div>
                <div className="w-6 h-6 rounded-full bg-slate-200"></div>
              </div>
            </div>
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
        copyright: "© 2026 Remak Việt Nam. All rights reserved."
      },
      render: ({ bgColor, textColor, aboutText, col1Title, col1Links, col2Title, col2Links, copyright, fontFamily, logoText }) => {
        return (
          <div className={`w-full py-12 px-6 pointer-events-none ${fontFamily || ''} ${bgColor || 'bg-slate-900'}`} style={{ pointerEvents: 'none', ...(bgColor?.startsWith('#') ? {backgroundColor: bgColor} : {}) }}>
            <div className={`container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 ${textColor || 'text-slate-300'}`} style={textColor?.startsWith('#') ? {color: textColor} : {}}>
              <div>
                <div className="font-bold text-2xl text-brand-green italic mb-4">{logoText || "Remak®"}</div>
                <p>{aboutText}</p>
              </div>
              <div>
                <h3 className="font-bold text-white uppercase mb-4">{col1Title}</h3>
                {(col1Links || []).map((l, i) => <p key={i} className="mb-2">{l.label}</p>)}
              </div>
              <div>
                <h3 className="font-bold text-white uppercase mb-4">{col2Title}</h3>
                {(col2Links || []).map((l, i) => <p key={i} className="mb-2">{l.label}</p>)}
              </div>
              <div>
              </div>
            </div>
            <div className="border-t border-slate-800 mt-12 pt-8 text-center text-sm">
              {copyright}
            </div>
          </div>
        );
      }
    },
    HeroAccordion: {
      fields: {
        title: { type: "text" },
        subtitle: { type: "text" },
        text: { type: "textarea" },
        bgImage: { type: "text" },
        overlayOpacity: { type: "number", label: "Độ mờ nền đen (1-100)" }
      },
      defaultProps: {
        title: "BẢO VỆ CÔNG TRÌNH",
        subtitle: "Cách Nhiệt Toàn Diện",
        text: "Bảo vệ công trình khỏi sự khắc nghiệt của thời tiết với xốp XPS, PE Foam...",
        bgImage: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1920",
        overlayOpacity: 60
      },
      render: ({ title, subtitle, text, bgImage, overlayOpacity }) => (
        <section className="relative w-full h-[80vh] min-h-[600px] overflow-hidden bg-slate-900 flex items-center justify-center">
          <div className="absolute inset-0 z-0">
            <Image 
              src={bgImage || "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1920"} 
              alt="Hero" 
              fill 
              className="object-cover" 
              style={{ opacity: (overlayOpacity || 60) / 100 }}
            />
          </div>
          <div className="relative z-10 text-center max-w-4xl px-4 text-white">
            <h2 className="text-sm font-bold tracking-[0.2em] text-green-500 uppercase mb-4">{subtitle}</h2>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6">{title}</h1>
            <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto">{text}</p>
            <button className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white font-bold uppercase tracking-widest text-sm transition-colors rounded-sm">
              Khám Phá Ngay
            </button>
          </div>
        </section>
      ),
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
        bgColor: { type: "text", label: "Màu nền (Mã HEX/Tailwind)" }
      },
      defaultProps: {
        subtitle: "BỘ SƯU TẬP NỔI BẬT",
        title: "Sản Phẩm Của Chúng Tôi",
        align: "center",
        bgColor: "bg-zinc-50 dark:bg-[#111]"
      },
      render: ({ subtitle, title, align, bgColor }) => {
        const alignClass = align === 'center' ? 'text-center items-center mx-auto' : align === 'right' ? 'text-right items-end ml-auto' : 'text-left items-start mr-auto';
        const flexJustifyClass = align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start';

        return (
          <section className={`py-24 ${bgColor || 'bg-zinc-50 dark:bg-[#111]'}`}>
            <div className="container mx-auto px-6 max-w-[1400px]">
              <div className={`flex flex-col mb-16 gap-6 ${flexJustifyClass}`}>
                <div className={`max-w-2xl flex flex-col ${alignClass}`}>
                  <h2 className="text-sm font-bold tracking-[0.2em] text-brand-green uppercase mb-3">{subtitle}</h2>
                  <h3 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">{title}</h3>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {/* Dummy placeholders for Builder view. The real page.tsx will inject actual products if needed, or we just render placeholders in builder */}
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="aspect-[3/4] bg-slate-200 dark:bg-slate-800 rounded-sm relative overflow-hidden group">
                    <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-bold">Product {i}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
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
        textColor: { type: "text", label: "Màu chữ (VD: #0f172a hoặc text-slate-900)" }
      },
      defaultProps: {
        title: "Sản phẩm nổi bật",
        align: "center",
        bgColor: "",
        textColor: ""
      },
      render: ({ title, align, bgColor, textColor }) => {
        const bgStyle = bgColor && bgColor.startsWith('#') ? { backgroundColor: bgColor } : {};
        const bgClass = bgColor && !bgColor.startsWith('#') ? bgColor : '';
        const textStyle = textColor && textColor.startsWith('#') ? { color: textColor } : {};
        const textClass = textColor && !textColor.startsWith('#') ? textColor : 'text-slate-900 dark:text-white';

        return (
          <div className={`py-12 px-6 ${align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"} ${bgClass}`} style={bgStyle}>
            <h2 className={`text-3xl md:text-5xl font-black tracking-tight ${textClass}`} style={textStyle}>
              {title}
            </h2>
          </div>
        );
      }
    },
    Text: {
      fields: {
        content: { type: "textarea" },
        bgColor: { type: "text", label: "Màu nền" },
        textColor: { type: "text", label: "Màu chữ" }
      },
      defaultProps: {
        content: "Nội dung văn bản mô tả...",
        bgColor: "",
        textColor: ""
      },
      render: ({ content, bgColor, textColor }) => {
        const bgStyle = bgColor && bgColor.startsWith('#') ? { backgroundColor: bgColor } : {};
        const bgClass = bgColor && !bgColor.startsWith('#') ? bgColor : '';
        const textStyle = textColor && textColor.startsWith('#') ? { color: textColor } : {};
        const textClass = textColor && !textColor.startsWith('#') ? textColor : 'text-slate-700 dark:text-slate-300';

        return (
          <div className={`py-8 px-6 ${bgClass}`} style={bgStyle}>
            <div className="max-w-4xl mx-auto">
              <p className={`leading-relaxed text-lg whitespace-pre-wrap ${textClass}`} style={textStyle}>
                {content}
              </p>
            </div>
          </div>
        );
      }
    },
  },
};
