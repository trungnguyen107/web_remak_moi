import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Proxy bảo vệ các route /admin/*.
 * Kiểm tra cookie admin_token (JWT được set khi login thành công).
 * Nếu chưa có token → redirect về /admin/login.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Chỉ bảo vệ /admin, bỏ qua /admin/login và /api/*
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login')) {
    return NextResponse.next();
  }

  const token = request.cookies.get('admin_token')?.value;

  if (!token) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/admin/login';
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
