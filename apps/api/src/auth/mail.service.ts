import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly appUrl: string;

  constructor(private readonly config: ConfigService) {
    this.appUrl = config.get<string>('APP_URL', 'http://localhost:3000');
  }

  async sendVerifyEmail(to: string, rawToken: string): Promise<void> {
    const url = `${this.appUrl}/verify-email?token=${rawToken}`;
    this.logger.log(`[VERIFY EMAIL] To: ${to} | URL: ${url}`);
    // TODO: integrate nodemailer/sendgrid
    // await this.transporter.sendMail({ to, subject: 'Xác minh email Remak', html: template(url) });
  }

  async sendPasswordReset(to: string, rawToken: string, userType: 'user' | 'customer'): Promise<void> {
    const path = userType === 'user' ? '/admin/reset-password' : '/reset-password';
    const url = `${this.appUrl}${path}?token=${rawToken}`;
    this.logger.log(`[RESET PASSWORD] To: ${to} | URL: ${url}`);
    // TODO: integrate nodemailer/sendgrid
  }
}
