import { FlashSalesService } from './flash-sales.service';
export declare class FlashSalesController {
    private readonly flashSalesService;
    constructor(flashSalesService: FlashSalesService);
    findAll(page: number, limit: number): Promise<{
        data: any;
        meta: {
            total: any;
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
    addProduct(id: number, body: any): Promise<any>;
    removeProduct(id: number, productId: number): Promise<{
        success: boolean;
    }>;
}
