import { Controller, Post, Get, Body, Req, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { JwtGuard } from './jwt.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ── customer login — 2 paths cho tương thích cũ + mới ────────────────

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() body: LoginDto) {
    return this.authService.loginCustomer(body.email, body.password);
  }

  @Post('login/customer')
  @HttpCode(HttpStatus.OK)
  loginCustomer(@Body() body: LoginDto) {
    return this.authService.loginCustomer(body.email, body.password);
  }

  // ── customer register ─────────────────────────────────────────────────

  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.registerCustomer({
      email: body.email,
      password: body.password,
      fullName: body.fullName,
      phone: body.phone,
    });
  }

  // ── admin login ───────────────────────────────────────────────────────

  @Post('login/admin')
  @HttpCode(HttpStatus.OK)
  loginAdmin(@Body() body: LoginDto) {
    return this.authService.loginAdmin(body.email, body.password);
  }

  // ── current user info ─────────────────────────────────────────────────

  @Get('me')
  @UseGuards(JwtGuard)
  me(@Req() req: any) {
    return req.user;
  }
}
