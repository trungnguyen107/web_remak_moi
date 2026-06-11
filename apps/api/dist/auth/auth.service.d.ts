import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private readonly jwt;
    constructor(jwt: JwtService);
    private sign;
    loginCustomer(email: string, password: string): Promise<{
        token: string;
        access_token: string;
        user: {
            id: any;
            email: any;
            fullName: any;
            phone: any;
            role: string;
        };
    }>;
    registerCustomer(data: {
        email: string;
        password: string;
        fullName: string;
        phone?: string;
    }): Promise<{
        token: string;
        access_token: string;
        user: {
            id: any;
            email: any;
            fullName: any;
            phone: any;
            role: string;
        };
    }>;
    loginAdmin(email: string, password: string): Promise<{
        token: string;
        access_token: string;
        user: {
            id: any;
            email: any;
            fullName: any;
            role: any;
            roleName: any;
        };
    }>;
    verifyToken(token: string): Promise<any>;
}
