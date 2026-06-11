# Kiến trúc Luồng Dữ liệu (Data Flow & ERPNext Integration)

Tài liệu này mô tả chi tiết cách luồng dữ liệu của hệ thống Remak B2B hoạt động, từ lúc khách hàng thao tác trên Website (Next.js) đến Backend (NestJS), lưu trữ (PostgreSQL) và quy trình đồng bộ với hệ thống quản trị nội bộ ERPNext.

## 1. Sơ đồ Kiến trúc Tổng thể (Architecture Diagram)

```mermaid
graph TD
    A[Khách hàng / Client\n Next.js App Router] <-->|REST API\n JSON / HTTP| B(Backend Server\n NestJS)
    B <-->|Prisma ORM| C[(Database\n PostgreSQL)]
    B <-->|Cronjob / Webhooks\n Frappe API| D[ERPNext System\n Remak ERP]
    
    subgraph Frontend
    A
    end
    
    subgraph Backend Core
    B
    C
    end
    
    subgraph Internal System
    D
    end
```

## 2. Các luồng dữ liệu (Data Flows)

### A. Luồng Hiển thị Sản phẩm (Website <- Backend)
*Mục đích: Hiển thị sản phẩm trên web mà không phụ thuộc quá nhiều vào tốc độ của ERP.*
1. **Next.js (Web):** Khi tải trang `/san-pham`, Server Component của Next.js gọi HTTP GET `http://localhost:4000/api/products` tới NestJS.
2. **NestJS (API):** Sử dụng `PrismaClient` để truy vấn bảng `Product` trong PostgreSQL.
3. **PostgreSQL:** Trả về kết quả, NestJS parse ra JSON và gửi ngược lại Next.js để Render HTML giao cho trình duyệt của Khách.

### B. Luồng Nhận Báo giá (Website -> Backend -> ERPNext)
*Mục đích: Ghi nhận yêu cầu báo giá của khách và đẩy về ERP để Sale chăm sóc.*
1. Khách hàng thêm sản phẩm vào Giỏ và gửi **Yêu cầu Báo giá (Quotation)**.
2. NestJS nhận dữ liệu, tạo bản ghi trong bảng `Quotation` trên PostgreSQL với trạng thái `sync_status = "PENDING"`.
3. **Background Worker (Cronjob)** của NestJS (hoặc cơ chế event-driven) sẽ quét các đơn có trạng thái `PENDING`.
4. NestJS dùng `Axios` gọi API chuẩn của ERPNext (Frappe REST API): `POST /api/resource/Quotation`.
5. Nếu ERPNext phản hồi thành công (trả về mã đơn ERP), NestJS cập nhật lại `Quotation` với `sync_status = "SYNCED"` và lưu trữ `erp_id`. Nếu thất bại, chuyển thành `FAILED` để thử lại.

### C. Luồng Đồng bộ Hàng hóa từ ERP (ERPNext -> Backend)
*Mục đích: Khi ERP thêm mã sản phẩm mới, website phải có.*
- **Cách 1 (Webhooks):** Cấu hình Webhook trên ERPNext. Khi tạo `Item` mới, ERPNext tự động POST về webhook của NestJS (`/api/erp/webhooks/item`). NestJS nhận data và lưu vào PostgreSQL.
- **Cách 2 (Polling):** NestJS chạy cronjob mỗi 10 phút, gọi GET `/api/resource/Item?filters={"modified": [">", "last_sync_time"]}` để kéo các mặt hàng mới/sửa về update PostgreSQL.
- Trong Prisma Schema, tôi đã thiết kế sẵn các cột như `erp_item_code`, `erp_id` để chuẩn bị cho việc mapping này.

## 3. Cấu trúc Database (PostgreSQL - Prisma) đã chuẩn bị sẵn cho ERP

> [!NOTE]
> Sơ đồ dưới đây là các bảng chính đã được thiết kế sẵn sàng cho việc Đồng bộ ERP (ERP Sync Ready).

| Bảng (Model) | Ý nghĩa trên Website | Mapping với ERPNext (Dự kiến) | Trạng thái Code hiện tại |
| :--- | :--- | :--- | :--- |
| **`Category`** | Danh mục sản phẩm (Cách âm, cách nhiệt...) | `Item Group` | Đã có `erp_id` |
| **`Product`** | Sản phẩm, Hàng hóa | `Item` | Đã có `erp_item_code`, `price` |
| **`Customer`** | Tài khoản khách hàng đăng nhập web | `Customer` | Đã có `erp_id` |
| **`Quotation`** | Đơn yêu cầu báo giá từ giỏ hàng | `Quotation` | Đã có `erp_id`, `sync_status` |
| **`ContactLead`** | Form tư vấn liên hệ | `Lead` | Đã có `erp_id`, `sync_status` |

> [!IMPORTANT]
> Với kiến trúc Middleware Model (dùng PostgreSQL ở giữa làm cầu nối) này, Website của bạn sẽ luôn chạy với tốc độ cực nhanh (không bị nghẽn do ERP), đồng thời ERP cũng không bị quá tải khi website có hàng nghìn lượt truy cập cùng lúc. Mọi đồng bộ đều diễn ra ngầm (Background).
