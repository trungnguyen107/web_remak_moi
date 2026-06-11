import { ConfigService } from '@nestjs/config';
export declare class MailService {
    private readonly config;
    private readonly logger;
    private readonly appUrl;
    constructor(config: ConfigService);
    sendVerifyEmail(to: string, rawToken: string): Promise<void>;
    sendPasswordReset(to: string, rawToken: string, userType: 'user' | 'customer'): Promise<void>;
}
