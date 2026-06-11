# Architecture Decision Record (ADR)
Dự án: Remak Webshop (Commercial Website)
Cập nhật: 2026-06

## 1. Kiến trúc tổng thể (3-Tier Architecture)
Website không gọi trực tiếp hệ thống ERPNext mà bắt buộc phải đi qua một API Layer (Node.js). Điều này giúp bảo mật API Key của ERPNext, có thể thiết lập Rate Limiting và áp dụng các cơ chế Caching (Redis).

**Các lớp kiến trúc:**
- **Frontend Layer:** Giao tiếp với người dùng cuối, hiển thị dữ liệu (Next.js).
- **Backend API Layer:** Nhận request từ Frontend, xử lý nghiệp vụ, kiểm tra cache và gọi sang ERPNext (NestJS).
- **Core System & Database Layer:** PostgreSQL lưu trữ tạm và cấu hình website, Redis lưu cache siêu tốc, và ERPNext là Source of Truth.

## 2. Lựa chọn Công nghệ (Tech Stack Justification)

### 2.1 Frontend: Next.js 14+ (App Router)
- **Lý do chọn:** Next.js hỗ trợ SSR/SSG cực tốt, đáp ứng hoàn hảo tiêu chí "SEO & PageSpeed" của đề bài (Lighthouse > 95). Component `next/image` và tự động tối ưu hóa font chữ giúp web tải cực nhanh. App Router cho phép tạo các Route Handler dễ dàng.
- **Trade-off:** Cần học thêm về khái niệm React Server Components (RSC) so với React thuần.

### 2.2 Backend: NestJS
- **Lý do chọn:** NestJS sử dụng TypeScript mặc định, cấu trúc chia Module rõ ràng (giống Angular). Điều này rất phù hợp với môi trường doanh nghiệp (Enterprise), dễ dàng chia tách các module: `Products`, `Quotations`, `ERPNextSync`. Nó cũng tích hợp sẵn thư viện để làm API Swagger Docs (một yêu cầu bắt buộc của bài đánh giá).
- **Trade-off:** Cấu trúc ban đầu cồng kềnh hơn ExpressJS.

### 2.3 Database: PostgreSQL 15+ & Prisma ORM
- **Lý do chọn:** PostgreSQL là một RDBMS cực kỳ mạnh mẽ, xử lý tốt JSONB (để lưu mảng ảnh linh hoạt) và hỗ trợ tốt cho Prisma. Prisma cung cấp Type-safe Database Client, giúp đồng bộ kiểu dữ liệu chặt chẽ với NestJS và Next.js.
- **Trade-off:** Cần cài đặt Docker để chạy môi trường Local.

### 2.4 Caching: Redis
- **Lý do chọn:** Đáp ứng yêu cầu Caching giá sản phẩm với TTL 15 phút. Khi ERPNext gặp sự cố, Redis có vai trò làm fallback layer giữ hệ thống hoạt động ổn định. Tốc độ đọc ghi memory siêu nhanh.

## 3. Lược đồ Triển khai (Monorepo)
Dự án được cấu trúc thành Monorepo giúp quản lý mã nguồn tập trung:
```text
/
├── apps/
│   ├── web/     # Next.js Frontend
│   └── api/     # NestJS Backend
├── docker-compose.yml
└── ARCHITECTURE.md
```
