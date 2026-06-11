export declare class ArticlesService {
    private cache;
    constructor(cache: any);
    findAll(opts: {
        page?: number;
        limit?: number;
        category?: string;
    }): Promise<any>;
    findBySlug(slug: string): Promise<any>;
    adminFindAll(opts: {
        page?: number;
        limit?: number;
        status?: string;
    }): Promise<{
        data: any;
        meta: {
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    adminFindById(id: number): Promise<{
        id: any;
        title: any;
        slug: any;
        excerpt: any;
        content: any;
        featuredImage: any;
        category: {
            id: any;
            name: any;
            slug: any;
        } | null;
        author: {
            id: any;
            fullName: any;
            avatarUrl: any;
        } | null;
        status: any;
        publishedAt: any;
        viewCount: any;
        metaTitle: any;
        metaDescription: any;
    }>;
    adminCreate(data: any): Promise<{
        id: any;
        title: any;
        slug: any;
        excerpt: any;
        content: any;
        featuredImage: any;
        category: {
            id: any;
            name: any;
            slug: any;
        } | null;
        author: {
            id: any;
            fullName: any;
            avatarUrl: any;
        } | null;
        status: any;
        publishedAt: any;
        viewCount: any;
        metaTitle: any;
        metaDescription: any;
    }>;
    adminUpdate(id: number, data: any): Promise<{
        id: any;
        title: any;
        slug: any;
        excerpt: any;
        content: any;
        featuredImage: any;
        category: {
            id: any;
            name: any;
            slug: any;
        } | null;
        author: {
            id: any;
            fullName: any;
            avatarUrl: any;
        } | null;
        status: any;
        publishedAt: any;
        viewCount: any;
        metaTitle: any;
        metaDescription: any;
    }>;
    adminDelete(id: number): Promise<void>;
    private format;
}
