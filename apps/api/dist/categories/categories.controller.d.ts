import { CategoriesService } from './categories.service';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    findAll(): Promise<any>;
    adminFindAll(): Promise<{
        id: any;
        name: any;
        slug: any;
        description: any;
        isActive: any;
        productCount: any;
    }[]>;
    findOne(slug: string): Promise<any>;
    findProducts(slug: string, q?: string, page?: number, limit?: number): Promise<any>;
    adminCreate(body: {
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
    adminUpdate(id: number, body: {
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
}
