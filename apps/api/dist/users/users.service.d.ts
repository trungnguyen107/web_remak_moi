export declare class UsersService {
    findAll(): Promise<any>;
    create(data: {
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
    update(id: number, data: {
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
    remove(id: number): Promise<{
        success: boolean;
    }>;
    toggleActive(id: number): Promise<{
        isActive: any;
    }>;
}
