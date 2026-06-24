import type { Request } from 'express';
import { ArticlesService } from './articles.service';
export declare class ArticlesController {
    private readonly articlesService;
    constructor(articlesService: ArticlesService);
    adminList(page?: number, limit?: number, status?: string, q?: string): Promise<{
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
    adminFindOne(id: number): Promise<{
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
    findCategories(): Promise<{
        id: number;
        slug: string;
        name: string;
    }[]>;
    findAll(category?: string, page?: number, limit?: number, q?: string): Promise<any>;
    findOne(slug: string): Promise<any>;
    adminCreate(body: any, req: Request): Promise<{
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
    adminUpdate(id: number, body: any): Promise<{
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
}
