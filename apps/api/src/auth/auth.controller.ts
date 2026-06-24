import { Controller, Post, Get, Body, Req, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { JwtGuard } from './jwt.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Throttle, SkipThrottle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ── customer login — 2 paths cho tương thích cũ + mới ────────────────

  // 5 login attempts per minute per IP
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ short: { ttl: 60000, limit: 5 }, medium: { ttl: 60000, limit: 5 } })
  login(@Body() body: LoginDto) {
    return this.authService.loginCustomer(body.email, body.password);
  }

  @Post('login/customer')
  @HttpCode(HttpStatus.OK)
  @Throttle({ short: { ttl: 60000, limit: 5 }, medium: { ttl: 60000, limit: 5 } })
  loginCustomer(@Body() body: LoginDto) {
    return this.authService.loginCustomer(body.email, body.password);
  }

  @Post('register')
  @Throttle({ short: { ttl: 60000, limit: 5 }, medium: { ttl: 60000, limit: 5 } })
  register(@Body() body: RegisterDto) {
    return this.authService.registerCustomer({
      email: body.email,
      password: body.password,
      fullName: body.fullName,
      phone: body.phone,
      companyName: body.companyName,
      taxNumber: body.taxNumber,
    });
  }

  @Post('login/admin')
  @HttpCode(HttpStatus.OK)
  @Throttle({ short: { ttl: 60000, limit: 5 }, medium: { ttl: 60000, limit: 5 } })
  loginAdmin(@Body() body: LoginDto) {
    return this.authService.loginAdmin(body.email, body.password);
  }

  @Get('me')
  @UseGuards(JwtGuard)
  @SkipThrottle()
  me(@Req() req: any) {
    return req.user;
  }
}
