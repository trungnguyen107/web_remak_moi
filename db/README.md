# DB — Remak VN Database Layer

Thư mục này chứa tất cả tài nguyên liên quan đến database.

## Nội dung

| File | Mô tả |
|------|-------|
| `prisma_schema.prisma` | Prisma schema chính — source of truth |
| `REMAK_VN_OPTIMIZED.sql` | SQL DDL đầy đủ (backup / reference) |
| `REMAK_VN_OPTIMIZED_DBML.dbml` | DBML diagram (dùng với dbdiagram.io) |
| `seed_remak.sql` | Dữ liệu mẫu ban đầu |
| `SETUP_FIX_GUIDE.txt` | Hướng dẫn setup database |

## Setup lần đầu

```bash
# 1. Copy file env
cp ../backend/.env.example ../backend/.env
# Điền DATABASE_URL vào .env

# 2. Cài dependencies
npm install

# 3. Generate Prisma client (cho backend sử dụng)
npm run generate

# 4. Push schema lên database
npm run push

# 5. (Tuỳ chọn) Mở Prisma Studio
npm run studio
```

## Kết nối giữa backend và db

Backend (`../backend/`) sử dụng Prisma client được generate từ `prisma_schema.prisma` này.

```bash
# Chạy từ thư mục backend/
npm run db:generate
```
