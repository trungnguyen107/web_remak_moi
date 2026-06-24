import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private readonly jwt;
    constructor(jwt: JwtService);
    private sign;
    loginCustomer(email: string, password: string): Promise<{
        token: string;
        access_token: string;
        user: {
            id: number;
            email: string;
            fullName: string;
            phone: string | null;
            role: string;
        };
    }>;
    registerCustomer(data: {
        email: string;
        password: string;
        fullName: string;
        phone?: string;
        companyName?: string;
        taxNumber?: string;
    }): Promise<{
        token: string;
        access_token: string;
        user: {
            id: number;
            email: string;
            fullName: string;
            phone: string | null;
            role: string;
        };
    }>;
    loginAdmin(email: string, password: string): Promise<{
        token: string;
        access_token: string;
        user: {
            id: number;
            email: string;
            fullName: string;
            role: string;
            roleName: string;
        };
    }>;
    verifyToken(token: string): Promise<any>;
}
