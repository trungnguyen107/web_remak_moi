import { CustomersService } from './customers.service';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
    getMyProfile(req: any): Promise<{
        id: any;
        email: any;
        phone: any;
        fullName: any;
        companyName: any;
        taxNumber: any;
        avatarUrl: any;
        totalOrders: any;
        totalSpent: number;
        loyaltyPoints: any;
        isActive: any;
        createdAt: any;
    }>;
    updateMyProfile(req: any, body: {
        fullName?: string;
        phone?: string;
        companyName?: string;
        taxNumber?: string;
    }): Promise<{
        id: any;
        email: any;
        phone: any;
        fullName: any;
        companyName: any;
        taxNumber: any;
        isActive: any;
    }>;
    adminList(page: number, limit: number, q?: string): Promise<{
        data: any;
        meta: {
            total: any;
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
    }): Promise<{
        id: any;
        email: any;
        phone: any;
        fullName: any;
        companyName: any;
        isActive: any;
        createdAt: any;
    }>;
    updateCustomer(id: number, body: {
        email?: string;
        phone?: string;
        fullName?: string;
        companyName?: string;
        taxNumber?: string;
    }): Promise<{
        id: any;
        email: any;
        phone: any;
        fullName: any;
        companyName: any;
        taxNumber: any;
        isActive: any;
        createdAt: any;
    }>;
    toggleActive(id: number): Promise<{
        id: any;
        isActive: any;
        fullName: any;
        email: any;
    }>;
    deleteCustomer(id: number): Promise<{
        success: boolean;
    }>;
}
