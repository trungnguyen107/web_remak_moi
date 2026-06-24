export declare class CategoriesService {
    private cache;
    constructor(cache: any);
    findAll(): Promise<any>;
    findBySlug(slug: string): Promise<any>;
    findProducts(slug: string, opts: {
        page?: number;
        limit?: number;
        q?: string;
    }): Promise<any>;
    adminCreate(data: {
        name: string;
        slug: string;
        type?: string;
        description?: string;
    }): Promise<{
        id: number;
        name: string;
        slug: string;
        description: string | null;
        isActive: boolean | null;
    }>;
    adminUpdate(id: number, data: {
        name?: string;
        slug?: string;
        description?: string;
    }): Promise<{
        id: number;
        name: string;
        slug: string;
        description: string | null;
        isActive: boolean | null;
    }>;
    adminDelete(id: number): Promise<{
        success: boolean;
    }>;
    adminFindAll(): Promise<{
        id: any;
        name: any;
        slug: any;
        description: any;
        isActive: any;
        productCount: any;
    }[]>;
}
