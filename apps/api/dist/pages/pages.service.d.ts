export declare class PagesService {
    constructor();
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
    findOne(id: number): Promise<{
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
    findBySlug(slug: string): Promise<{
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
    update(id: number, data: any): Promise<{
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
    remove(id: number): Promise<{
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
    updatePuckData(idOrSlug: number | string, puckData: any): Promise<{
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
    private syncHeaderFooterToSettings;
}
