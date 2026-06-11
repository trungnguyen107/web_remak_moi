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
            id: any;
            email: any;
            fullName: any;
            phone: any;
            role: string;
        };
    }>;
    loginCustomer(body: LoginDto): Promise<{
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
    register(body: RegisterDto): Promise<{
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
    loginAdmin(body: LoginDto): Promise<{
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
    me(req: any): any;
}
