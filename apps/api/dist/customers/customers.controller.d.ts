import { CustomersService } from './customers.service';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
    getMyProfile(req: any): Promise<{
        id: number;
        email: string;
        phone: string | null;
        fullName: string;
        companyName: string | null;
        taxNumber: string | null;
        avatarUrl: string | null;
        totalOrders: number;
        totalSpent: number;
        loyaltyPoints: number;
        isActive: boolean | null;
        createdAt: Date | null;
    }>;
    updateMyProfile(req: any, body: {
        fullName?: string;
        phone?: string;
        companyName?: string;
        taxNumber?: string;
    }): Promise<{
        id: number;
        email: string;
        phone: string | null;
        fullName: string;
        companyName: string | null;
        taxNumber: string | null;
        isActive: boolean | null;
    }>;
    changeMyPassword(req: any, body: {
        currentPassword: string;
        newPassword: string;
    }): Promise<{
        success: boolean;
    }>;
    adminList(page: number, limit: number, q?: string): Promise<{
        data: {
            id: any;
            email: any;
            phone: any;
            fullName: any;
            companyName: any;
            taxNumber: any;
            totalOrders: any;
            totalSpent: number;
            loyaltyPoints: any;
            isActive: any;
            createdAt: any;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    adminCreate(body: {
        email: string;
        phone?: string;
        fullName: string;
        companyName?: string;
        taxNumber?: string;
        password?: string;
    }): Promise<{
        id: number;
        email: string;
        phone: string | null;
        fullName: string;
        companyName: string | null;
        isActive: boolean | null;
        createdAt: Date | null;
    }>;
    adminChangePassword(id: number, body: {
        password: string;
    }): Promise<{
        success: boolean;
    }>;
    updateCustomer(id: number, body: {
        email?: string;
        phone?: string;
        fullName?: string;
        companyName?: string;
        taxNumber?: string;
    }): Promise<{
        id: number;
        email: string;
        phone: string | null;
        fullName: string;
        companyName: string | null;
        taxNumber: string | null;
        isActive: boolean | null;
        createdAt: Date | null;
    }>;
    toggleActive(id: number): Promise<{
        id: number;
        isActive: boolean | null;
        fullName: string;
        email: string;
    }>;
    deleteCustomer(id: number): Promise<{
        success: boolean;
    }>;
}
