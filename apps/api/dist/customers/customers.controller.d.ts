import { CustomersService } from './customers.service';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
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
    toggleActive(id: number): Promise<any>;
}
