import { IsEmail, IsString, IsOptional, MinLength, Matches } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
  password: string;

  @IsString()
  @MinLength(2, { message: 'Họ tên phải có ít nhất 2 ký tự' })
  fullName: string;

  @IsOptional()
  @IsString()
  @Matches(/^(0|\+84)[0-9]{8,10}$/, { message: 'Số điện thoại không hợp lệ' })
  phone?: string;
}
