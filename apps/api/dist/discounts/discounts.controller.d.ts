import { DiscountsService } from './discounts.service';
export declare class DiscountsController {
    private readonly discountsService;
    constructor(discountsService: DiscountsService);
    validate(code: string): Promise<{
        id: any;
        code: any;
        description: any;
        discountType: any;
        discountValue: number | null;
        discountPercent: number | null;
        minOrderValue: number | null;
        maxDiscountAmount: number | null;
        usageLimit: any;
        usedCount: any;
        validFrom: any;
        validUntil: any;
        isActive: any;
        createdAt: any;
    }>;
    findAll(page: number, limit: number, q?: string): Promise<{
        data: {
            id: any;
            code: any;
            description: any;
            discountType: any;
            discountValue: number | null;
            discountPercent: number | null;
            minOrderValue: number | null;
            maxDiscountAmount: number | null;
            usageLimit: any;
            usedCount: any;
            validFrom: any;
            validUntil: any;
            isActive: any;
            createdAt: any;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    create(body: any): Promise<{
        id: any;
        code: any;
        description: any;
        discountType: any;
        discountValue: number | null;
        discountPercent: number | null;
        minOrderValue: number | null;
        maxDiscountAmount: number | null;
        usageLimit: any;
        usedCount: any;
        validFrom: any;
        validUntil: any;
        isActive: any;
        createdAt: any;
    }>;
    update(id: number, body: any): Promise<{
        id: any;
        code: any;
        description: any;
        discountType: any;
        discountValue: number | null;
        discountPercent: number | null;
        minOrderValue: number | null;
        maxDiscountAmount: number | null;
        usageLimit: any;
        usedCount: any;
        validFrom: any;
        validUntil: any;
        isActive: any;
        createdAt: any;
    }>;
    remove(id: number): Promise<{
        success: boolean;
    }>;
}
