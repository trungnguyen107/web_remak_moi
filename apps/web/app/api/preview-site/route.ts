import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

/**
 * GET /api/preview-site
 * Opens the homepage in visitor mode by temporarily suppressing the admin_token.
 * Sets a short-lived `preview_mode=1` cookie so layout.tsx treats the request
 * as a non-admin even though admin_token is present in the same browser.
 * Redirects to / in a new tab (called via <a target="_blank">).
 */
export async function GET() {
  const cookieStore = await cookies();
  const hasAdmin = cookieStore.has('admin_token');

  if (!hasAdmin) {
    return NextResponse.redirect(new URL('/', process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'));
  }

  const res = NextResponse.redirect(
    new URL('/?_preview=1', process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  );

  // Short-lived flag cookie — 30 seconds, enough for one page load
  res.cookies.set('visitor_preview', '1', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 30,
  });

  return res;
}
