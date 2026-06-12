export declare class CustomersService {
    findAll(opts: {
        page?: number;
        limit?: number;
        q?: string;
    }): Promise<{
        data: any;
        meta: {
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    create(data: {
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
    toggleActive(id: number): Promise<{
        id: any;
        isActive: any;
        fullName: any;
        email: any;
    }>;
    updateCustomer(id: number, data: {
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
    getProfile(id: number): Promise<{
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
    updateProfile(id: number, data: {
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
    deleteCustomer(id: number): Promise<{
        success: boolean;
    }>;
}
