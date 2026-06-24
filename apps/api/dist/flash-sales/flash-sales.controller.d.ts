import { FlashSalesService } from './flash-sales.service';
export declare class FlashSalesController {
    private readonly flashSalesService;
    constructor(flashSalesService: FlashSalesService);
    findAll(page: number, limit: number): Promise<{
        data: {
            id: any;
            name: any;
            slug: any;
            description: any;
            bannerImageUrl: any;
            startTime: any;
            endTime: any;
            discountType: any;
            discountValue: number | null;
            discountPercent: number | null;
            quantityLimit: any;
            quantitySold: any;
            isFeatured: any;
            isActive: any;
            statusTag: string;
            products: any;
            createdAt: any;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: number): Promise<{
        id: any;
        name: any;
        slug: any;
        description: any;
        bannerImageUrl: any;
        startTime: any;
        endTime: any;
        discountType: any;
        discountValue: number | null;
        discountPercent: number | null;
        quantityLimit: any;
        quantitySold: any;
        isFeatured: any;
        isActive: any;
        statusTag: string;
        products: any;
        createdAt: any;
    }>;
    create(body: any): Promise<{
        id: any;
        name: any;
        slug: any;
        description: any;
        bannerImageUrl: any;
        startTime: any;
        endTime: any;
        discountType: any;
        discountValue: number | null;
        discountPercent: number | null;
        quantityLimit: any;
        quantitySold: any;
        isFeatured: any;
        isActive: any;
        statusTag: string;
        products: any;
        createdAt: any;
    }>;
    update(id: number, body: any): Promise<{
        id: any;
        name: any;
        slug: any;
        description: any;
        bannerImageUrl: any;
        startTime: any;
        endTime: any;
        discountType: any;
        discountValue: number | null;
        discountPercent: number | null;
        quantityLimit: any;
        quantitySold: any;
        isFeatured: any;
        isActive: any;
        statusTag: string;
        products: any;
        createdAt: any;
    }>;
    remove(id: number): Promise<{
        success: boolean;
    }>;
    addProduct(id: number, body: any): Promise<{
        id: number;
        created_at: Date | null;
        display_order: number | null;
        product_id: number;
        flash_sale_id: number;
        flash_price: import("@remak/database/dist/generated-client/runtime/library").Decimal | null;
        quantity_limit: number | null;
        quantity_sold: number | null;
    }>;
    removeProduct(id: number, productId: number): Promise<{
        success: boolean;
    }>;
}
