export declare class ArticlesService {
    private cache;
    constructor(cache: any);
    findAll(opts: {
        page?: number;
        limit?: number;
        category?: string;
        q?: string;
    }): Promise<any>;
    findBySlug(slug: string): Promise<any>;
    findCategories(): Promise<{
        id: number;
        name: string;
        slug: string;
    }[]>;
    adminFindAll(opts: {
        page?: number;
        limit?: number;
        status?: string;
        q?: string;
    }): Promise<{
        data: {
            id: any;
            title: any;
            slug: any;
            excerpt: any;
            content: any;
            featuredImage: any;
            images: any;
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
        }[];
        meta: {
            total: number;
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
        images: any;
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
        images: any;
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
        images: any;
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
    private handlePrismaError;
    private format;
}
