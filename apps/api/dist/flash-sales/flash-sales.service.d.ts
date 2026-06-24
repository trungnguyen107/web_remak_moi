export declare class FlashSalesService {
    findAll(opts: {
        page: number;
        limit: number;
    }): Promise<{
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
    create(data: any): Promise<{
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
    update(id: number, data: any): Promise<{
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
    addProduct(flashSaleId: number, data: {
        productId: number;
        flashPrice: number;
        quantityLimit?: number;
    }): Promise<{
        id: number;
        created_at: Date | null;
        display_order: number | null;
        product_id: number;
        flash_sale_id: number;
        flash_price: import("@remak/database/dist/generated-client/runtime/library").Decimal | null;
        quantity_limit: number | null;
        quantity_sold: number | null;
    }>;
    removeProduct(flashSaleId: number, productId: number): Promise<{
        success: boolean;
    }>;
    private format;
}
