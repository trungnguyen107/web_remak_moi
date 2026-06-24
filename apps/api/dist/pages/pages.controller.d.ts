import { PagesService } from './pages.service';
export declare class PagesController {
    private readonly pagesService;
    constructor(pagesService: PagesService);
    findAll(): Promise<({
        users: {
            email: string;
            full_name: string;
            username: string;
        } | null;
    } & {
        id: number;
        created_at: Date | null;
        updated_at: Date | null;
        slug: string;
        meta_title: string | null;
        meta_description: string | null;
        title: string;
        author_id: number | null;
        status: string | null;
        puck_data: import("@remak/database/dist/generated-client/runtime/library").JsonValue | null;
    })[]>;
    findOne(idOrSlug: string): Promise<{
        id: number;
        created_at: Date | null;
        updated_at: Date | null;
        slug: string;
        meta_title: string | null;
        meta_description: string | null;
        title: string;
        author_id: number | null;
        status: string | null;
        puck_data: import("@remak/database/dist/generated-client/runtime/library").JsonValue | null;
    }>;
    create(data: any): Promise<{
        id: number;
        created_at: Date | null;
        updated_at: Date | null;
        slug: string;
        meta_title: string | null;
        meta_description: string | null;
        title: string;
        author_id: number | null;
        status: string | null;
        puck_data: import("@remak/database/dist/generated-client/runtime/library").JsonValue | null;
    }>;
    update(id: string, data: any): Promise<{
        id: number;
        created_at: Date | null;
        updated_at: Date | null;
        slug: string;
        meta_title: string | null;
        meta_description: string | null;
        title: string;
        author_id: number | null;
        status: string | null;
        puck_data: import("@remak/database/dist/generated-client/runtime/library").JsonValue | null;
    }>;
    remove(id: string): Promise<{
        id: number;
        created_at: Date | null;
        updated_at: Date | null;
        slug: string;
        meta_title: string | null;
        meta_description: string | null;
        title: string;
        author_id: number | null;
        status: string | null;
        puck_data: import("@remak/database/dist/generated-client/runtime/library").JsonValue | null;
    }>;
    updatePuckData(idOrSlug: string, data: any): Promise<{
        id: number;
        created_at: Date | null;
        updated_at: Date | null;
        slug: string;
        meta_title: string | null;
        meta_description: string | null;
        title: string;
        author_id: number | null;
        status: string | null;
        puck_data: import("@remak/database/dist/generated-client/runtime/library").JsonValue | null;
    }>;
}
