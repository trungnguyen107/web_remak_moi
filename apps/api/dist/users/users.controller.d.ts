import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    adminList(): Promise<any>;
    adminCreate(body: {
        username: string;
        email: string;
        password: string;
        fullName: string;
        phone?: string;
    }): Promise<{
        id: any;
        username: any;
        email: any;
        fullName: any;
        phone: any;
        isActive: any;
        createdAt: any;
        role: any;
    }>;
    adminUpdate(id: number, body: {
        fullName?: string;
        email?: string;
        phone?: string;
        password?: string;
        isActive?: boolean;
    }): Promise<{
        id: any;
        username: any;
        email: any;
        fullName: any;
        phone: any;
        isActive: any;
        createdAt: any;
        role: any;
    }>;
    adminDelete(id: number): Promise<{
        success: boolean;
    }>;
    toggleActive(id: number): Promise<{
        isActive: any;
    }>;
}
