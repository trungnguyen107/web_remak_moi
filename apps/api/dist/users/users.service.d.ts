export declare class UsersService {
    findAll(): Promise<{
        id: any;
        username: any;
        email: any;
        fullName: any;
        avatarUrl: any;
        phone: any;
        isActive: any;
        createdAt: any;
        role: any;
        roleCode: any;
    }[]>;
    create(data: {
        username: string;
        email: string;
        password: string;
        fullName: string;
        phone?: string;
    }): Promise<{
        id: number;
        username: string;
        email: string;
        fullName: string;
        phone: string | null;
        isActive: boolean | null;
        createdAt: Date | null;
        role: any;
    }>;
    update(id: number, data: {
        fullName?: string;
        email?: string;
        phone?: string;
        password?: string;
        isActive?: boolean;
    }): Promise<{
        id: number;
        username: string;
        email: string;
        fullName: string;
        phone: string | null;
        isActive: boolean | null;
        createdAt: Date | null;
        role: any;
    }>;
    remove(id: number): Promise<{
        success: boolean;
    }>;
    toggleActive(id: number): Promise<{
        isActive: boolean | null;
    }>;
}
