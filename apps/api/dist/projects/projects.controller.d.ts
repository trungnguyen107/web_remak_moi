import { ProjectsService } from './projects.service';
export declare class ProjectsController {
    private readonly projectsService;
    constructor(projectsService: ProjectsService);
    adminList(page?: number, limit?: number, status?: string, q?: string): Promise<{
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
    findCategories(): Promise<any>;
    findAll(category?: string, page?: number, limit?: number, q?: string): Promise<any>;
    findOne(slug: string): Promise<any>;
    adminCreate(body: any): Promise<{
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
    adminUpdate(id: number, body: any): Promise<{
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
}
