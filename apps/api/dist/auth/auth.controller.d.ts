import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(body: LoginDto): Promise<{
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
    loginCustomer(body: LoginDto): Promise<{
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
    register(body: RegisterDto): Promise<{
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
    loginAdmin(body: LoginDto): Promise<{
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
    me(req: any): any;
}
