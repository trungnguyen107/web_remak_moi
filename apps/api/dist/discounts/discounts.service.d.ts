export declare class DiscountsService {
    findAll(opts: {
        page: number;
        limit: number;
        q?: string;
    }): Promise<{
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
    create(data: any): Promise<{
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
    update(id: number, data: any): Promise<{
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
    private format;
}
