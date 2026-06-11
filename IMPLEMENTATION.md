# Implementation Log — Remak ERP Backend Separation

## Phase 1 — NestJS API Full Build
**Date:** 2026-06-05

---

### Packages Installed

`apps/api/package.json`:
- `@nestjs/jwt` — JWT signing/verification cho auth module
- `bcryptjs` — password hashing (compare với hash trong DB)
- `@types/bcryptjs` (devDep)

---

### Files Created

#### Auth Module (`apps/api/src/auth/`)
| File | Mô tả |
|------|-------|
| `auth.service.ts` | loginCustomer, loginAdmin, verifyToken — bcrypt + JWT signAsync |
| `auth.controller.ts` | POST /api/auth/login/customer, POST /api/auth/login/admin, GET /api/auth/me |
| `auth.module.ts` | JwtModule.register với secret từ env JWT_SECRET |
| `jwt.guard.ts` | Guard đọc Bearer token từ Authorization header, inject user vào request |
| `roles.guard.ts` | Guard kiểm tra role (admin/customer) từ JWT payload |

#### Products Module (`apps/api/src/products/`)
| File | Mô tả |
|------|-------|
| `products.service.ts` | findAll (paginated + filter q/category/featured), findBySlug (+viewCount++), findFlashSale |
| `products.controller.ts` | GET /api/products, GET /api/products/flash-sale, GET /api/products/:slug |
| `products.module.ts` | Module config |

#### Categories Module (`apps/api/src/categories/`)
| File | Mô tả |
|------|-------|
| `categories.service.ts` | findAll (với productCount), findBySlug (+subcategories), findProducts (paginated) |
| `categories.controller.ts` | GET /api/categories, GET /api/categories/:slug, GET /api/categories/:slug/products |
| `categories.module.ts` | Module config |

#### Articles Module (`apps/api/src/articles/`)
| File | Mô tả |
|------|-------|
| `articles.service.ts` | findAll (paginated), findBySlug (+viewCount++) |
| `articles.controller.ts` | GET /api/articles, GET /api/articles/:slug |
| `articles.module.ts` | Module config |

#### Contact Module (`apps/api/src/contact/`)
| File | Mô tả |
|------|-------|
| `contact.service.ts` | submitContact → contactMessage.create, submitQuotation → contactMessage.create (priority: high, refCode QT-XXXXXX) |
| `contact.controller.ts` | POST /api/contact, POST /api/contact/quotation |
| `contact.module.ts` | Module config |

---

### Files Modified

| File | Thay đổi |
|------|---------|
| `apps/api/src/app.module.ts` | Import 5 module mới: Auth, Products, Categories, Articles, Contact |
| `apps/api/src/app.controller.ts` | Xóa toàn bộ endpoint cũ (đã move vào modules), chỉ giữ GET /api/health |
| `apps/api/src/main.ts` | Thêm ValidationPipe global, CORS restrict theo WEB_URL env, log port khi start |

---

### API Endpoints sau Phase 1

```
GET  /api/health

POST /api/auth/login/customer    { email, password } → { token, user }
POST /api/auth/login/admin       { email, password } → { token, user }
GET  /api/auth/me                (Bearer token required)

GET  /api/products               ?q= &category= &page= &limit= &featured=
GET  /api/products/flash-sale    ?limit=
GET  /api/products/:slug

GET  /api/categories
GET  /api/categories/:slug
GET  /api/categories/:slug/products  ?q= &page= &limit=

GET  /api/articles               ?category= &page= &limit=
GET  /api/articles/:slug

POST /api/contact                { name, email, phone?, subject?, message }
POST /api/contact/quotation      { name, email, phone?, items[], projectNote? }
```

---

---

## Phase 2 — Express.js Backend + Folder Tách Riêng
**Date:** 2026-06-05

### Quyết định kiến trúc
- **Framework:** Express.js (thay NestJS) — đơn giản hơn, không có decorator
- **Folder:** `backend/` và `db/` ở root thay vì trong `apps/` và `packages/`

### Cấu trúc folder mới

```
erpweb/
├── frontend/        ← Next.js (apps/web — chưa move)
├── backend/         ← Express.js API (MỚI)
├── db/              ← Prisma schema + SQL (đã có, thêm package.json)
├── apps/api/        ← NestJS (cũ, có thể xoá sau)
└── docker-compose.yml
```

### Packages (backend/package.json)
- `express` — HTTP server
- `@prisma/client` — database ORM
- `jsonwebtoken` — JWT sign/verify
- `bcryptjs` — password hashing
- `cors` — CORS headers
- `dotenv` — env vars
- `ts-node-dev` (dev) — hot reload TypeScript

### Files Created — backend/

| File | Mô tả |
|------|-------|
| `package.json` | Dependencies Express + Prisma + JWT |
| `tsconfig.json` | TypeScript config (target ES2020, commonjs) |
| `.env.example` | Template env vars |
| `src/lib/prisma.ts` | PrismaClient singleton |
| `src/lib/jwt.ts` | signToken(), verifyToken() dùng jsonwebtoken HS256 |
| `src/middleware/auth.ts` | requireAuth middleware, requireRole() factory |
| `src/routes/auth.ts` | POST /login/customer, POST /login/admin, GET /me |
| `src/routes/products.ts` | GET /, GET /flash-sale, GET /:slug |
| `src/routes/categories.ts` | GET /, GET /:slug, GET /:slug/products |
| `src/routes/articles.ts` | GET /, GET /:slug |
| `src/routes/contact.ts` | POST /, POST /quotation |
| `src/index.ts` | Entry point — mount routes, cors, JSON body parser |

### Files Created — db/
| File | Mô tả |
|------|-------|
| `package.json` | Prisma scripts: generate, push, migrate, studio |
| `README.md` | Hướng dẫn setup |

### API Endpoints (Express backend)

```
GET  /api/health

POST /api/auth/login/customer
POST /api/auth/login/admin
GET  /api/auth/me                (Bearer token required)

GET  /api/products               ?q= &category= &page= &limit= &featured=
GET  /api/products/flash-sale    ?limit=
GET  /api/products/:slug

GET  /api/categories
GET  /api/categories/:slug
GET  /api/categories/:slug/products  ?q= &page= &limit=

GET  /api/articles               ?category= &page= &limit=
GET  /api/articles/:slug

POST /api/contact
POST /api/contact/quotation
```

---

## Cách Chạy Backend Mới

```bash
# 1. Vào thư mục backend
cd backend

# 2. Cài packages
npm install

# 3. Copy env và điền DATABASE_URL, JWT_SECRET
cp .env.example .env

# 4. Generate Prisma client từ schema trong db/
npm run db:generate

# 5. Chạy dev server (hot reload)
npm run dev
# → http://localhost:4000/api/health
```

---

---

## Phase 3 — Frontend Swap Prisma → API Client
**Date:** 2026-06-05

### Files Created — apps/web/lib/api/

| File | Mô tả |
|------|-------|
| `client.ts` | Base fetch wrapper, `apiFetch`, `apiPost`, `apiPut`, `apiDelete`. `ApiError` class. Đọc `API_URL` từ env |
| `products.ts` | `getProducts()`, `getProductBySlug()`, `getFlashSaleProducts()`. Types: `Product`, `ProductsResponse` |
| `articles.ts` | `getArticles()`, `getArticleBySlug()`. Types: `Article`, `ArticlesResponse` |
| `contact.ts` | `submitContact()`, `submitQuotation()` |

### Files Added — backend/src/routes/
| File | Mô tả |
|------|-------|
| `admin.ts` | Protected (requireAuth + requireRole). Dashboard stats, Products CRUD, Articles CRUD, Messages list/update, Categories list |

### Files Modified — apps/web

| File | Thay đổi |
|------|---------|
| `app/page.tsx` | Xoá 150 dòng raw SQL + Prisma. Dùng `getArticles()` + `getFlashSaleProducts()`. `Promise.allSettled()` song song |
| `app/san-pham/page.tsx` | Xoá Prisma + fallback API. Dùng `getProducts({ category, q, limit })` |
| `app/san-pham/[slug]/page.tsx` | Xoá `new PrismaClient()` trong cả `generateMetadata` và page component. Dùng `getProductBySlug(slug)` |
| `app/tin-tuc/page.tsx` | Xoá raw SQL. Dùng `getArticles({ limit: 24 })` |
| `app/tin-tuc/[slug]/page.tsx` | Xoá `prisma.$queryRaw` trong cả metadata và page. Dùng `getArticleBySlug(slug)` |
| `app/components/home/ProductGrid.tsx` | Xoá Prisma + fallback. Dùng `getProducts({ featured: true, limit: 8 })`. Rewrite clean |
| `app/giai-phap/[slug]/page.tsx` | Xoá `prisma.product.findMany`. Dùng `getProducts({ category, featured, limit: 3 })` |
| `app/actions/forms.ts` | Xoá `prisma.contactMessage.create`. Gọi `submitContact()` + `submitQuotation()` từ `lib/api/contact` |
| `app/actions/auth.ts` | Xoá `prisma.customer/user.findUnique` + `bcrypt`. Gọi `POST /api/auth/login/*` → set cookie |
| `.env` | Thêm `API_URL=http://localhost:4000` |

### Kết quả

**Không còn Prisma trong Next.js pages** — tất cả data fetching đi qua Express backend.

Luồng mới:
```
Browser → Next.js (SSR) → fetch(API_URL) → Express backend → Prisma → PostgreSQL
```

### Pending — Còn lại
- [ ] Cài packages `backend/`: `npm install` rồi test `npm run dev`
- [ ] `apps/web/app/admin/` pages — chưa swap (dùng Prisma trực tiếp, cần thêm `lib/api/admin.ts`)
- [ ] Move `apps/web` → `frontend/` (đổi tên folder)
- [ ] Xoá `apps/api/` (NestJS cũ) sau khi xác nhận Express hoạt động
