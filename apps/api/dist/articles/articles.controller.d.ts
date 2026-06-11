import { ArticlesService } from './articles.service';
export declare class ArticlesController {
    private readonly articlesService;
    constructor(articlesService: ArticlesService);
    findAll(category?: string, page?: number, limit?: number): Promise<any>;
    findOne(slug: string): Promise<any>;
    adminList(page?: number, limit?: number, status?: string): Promise<{
        data: any;
        meta: {
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    adminFindOne(id: number): Promise<{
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
    adminCreate(body: any): Promise<{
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
    adminUpdate(id: number, body: any): Promise<{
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
}
