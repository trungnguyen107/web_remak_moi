export declare class ProjectsService {
    private cache;
    constructor(cache: any);
    findAll(opts: {
        page?: number;
        limit?: number;
        category?: string;
        q?: string;
    }): Promise<any>;
    findBySlug(slug: string): Promise<any>;
    findCategories(): Promise<any>;
    adminFindAll(opts: {
        page?: number;
        limit?: number;
        status?: string;
        q?: string;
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
        images: any;
        clientName: any;
        location: any;
        category: any;
        status: any;
        viewCount: any;
        sortOrder: any;
        completedAt: any;
        createdAt: any;
    }>;
    adminCreate(data: any): Promise<{
        id: any;
        title: any;
        slug: any;
        excerpt: any;
        content: any;
        featuredImage: any;
        images: any;
        clientName: any;
        location: any;
        category: any;
        status: any;
        viewCount: any;
        sortOrder: any;
        completedAt: any;
        createdAt: any;
    }>;
    adminUpdate(id: number, data: any): Promise<{
        id: any;
        title: any;
        slug: any;
        excerpt: any;
        content: any;
        featuredImage: any;
        images: any;
        clientName: any;
        location: any;
        category: any;
        status: any;
        viewCount: any;
        sortOrder: any;
        completedAt: any;
        createdAt: any;
    }>;
    adminDelete(id: number): Promise<void>;
    private format;
}
