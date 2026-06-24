export declare class CustomersService {
    findAll(opts: {
        page?: number;
        limit?: number;
        q?: string;
    }): Promise<{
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
    create(data: {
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
    toggleActive(id: number): Promise<{
        id: number;
        isActive: boolean | null;
        fullName: string;
        email: string;
    }>;
    updateCustomer(id: number, data: {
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
    getProfile(id: number): Promise<{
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
    updateProfile(id: number, data: {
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
    changeMyPassword(id: number, currentPassword: string, newPassword: string): Promise<{
        success: boolean;
    }>;
    adminChangePassword(id: number, newPassword: string): Promise<{
        success: boolean;
    }>;
    deleteCustomer(id: number): Promise<{
        success: boolean;
    }>;
}
