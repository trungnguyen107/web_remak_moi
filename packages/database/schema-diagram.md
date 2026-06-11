# Sơ đồ Cấu trúc Cơ sở dữ liệu (Database Schema Diagram)

Đây là sơ đồ thực thể liên kết (ER Diagram) cho hệ thống Remak B2B, phản ánh chính xác cấu trúc của PostgreSQL (được định nghĩa trong Prisma). Bạn có thể xem sơ đồ này trực tiếp trên trình duyệt (hỗ trợ Mermaid) hoặc cài extension trên VSCode.

```mermaid
erDiagram
    Category ||--o{ Product : contains
    Category ||--o{ Category : "parent-child"
    
    Category {
        String id PK
        String erp_id "Nullable, Unique"
        String name
        String slug "Unique"
        Text description "Nullable"
        String parentId "Nullable, FK"
        DateTime createdAt
        DateTime updatedAt
    }

    Product {
        String id PK
        String erp_item_code "Nullable, Unique"
        String name
        String slug "Unique"
        Text description "Nullable"
        Text content "Nullable"
        Decimal price "Nullable"
        String status "Default: ACTIVE"
        Text images "JSON String"
        String categoryId "Nullable, FK"
        String meta_title "Nullable"
        String meta_description "Nullable"
        String canonical_url "Nullable"
        DateTime createdAt
        DateTime updatedAt
    }

    Customer ||--o{ Quotation : makes
    
    Customer {
        String id PK
        String erp_id "Nullable, Unique"
        String fullName
        String company "Nullable"
        String email "Nullable, Unique"
        String phone
        String address "Nullable"
        String password "Nullable"
        DateTime createdAt
        DateTime updatedAt
    }

    Quotation {
        String id PK
        String erp_id "Nullable, Unique"
        String customerId "FK"
        Text notes "Nullable"
        Decimal totalAmount "Nullable"
        String sync_status "Default: PENDING"
        Text items "JSON String"
        DateTime createdAt
        DateTime updatedAt
    }

    ContactLead {
        String id PK
        String erp_id "Nullable, Unique"
        String name
        String phone
        String email "Nullable"
        Text need
        String sync_status "Default: PENDING"
        DateTime createdAt
        DateTime updatedAt
    }

    Article {
        String id PK
        String title
        String slug "Unique"
        String category
        Text content
        String meta_title "Nullable"
        String meta_description "Nullable"
        DateTime createdAt
        DateTime updatedAt
    }

    Project {
        String id PK
        String title
        String slug "Unique"
        String spaceType
        Text description "Nullable"
        Text content
        Text images "JSON String"
        String meta_title "Nullable"
        String meta_description "Nullable"
        DateTime createdAt
        DateTime updatedAt
    }
```

## Chú thích luồng ERPNext (ERP Sync flow)
- Các trường `erp_id` và `erp_item_code` được sử dụng để mapping 1-1 với ID thực tế trên phần mềm ERPNext.
- `sync_status` có 3 trạng thái: `PENDING` (Chờ đồng bộ), `SYNCED` (Đã đẩy sang ERP thành công), `FAILED` (Lỗi đồng bộ).
