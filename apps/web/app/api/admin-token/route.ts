import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

/**
 * GET /api/admin-token
 * Trả về JWT admin token từ cookie server-side (httpOnly) cho client fetch.
 * Client component dùng fetch('/api/admin-token') để lấy token
 * rồi đính vào Authorization header khi gọi API backend.
 */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;

  if (!token) {
    return NextResponse.json({ token: null }, { status: 401 });
  }

  return NextResponse.json({ token });
}
