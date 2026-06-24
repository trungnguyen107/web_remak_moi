import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    adminList(): Promise<{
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
    adminCreate(body: {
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
    adminUpdate(id: number, body: {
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
    adminDelete(id: number): Promise<{
        success: boolean;
    }>;
    toggleActive(id: number): Promise<{
        isActive: boolean | null;
    }>;
}
