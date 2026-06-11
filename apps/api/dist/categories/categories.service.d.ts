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
}
