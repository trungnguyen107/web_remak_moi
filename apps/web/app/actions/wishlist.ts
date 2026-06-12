'use server';

import { cookies } from 'next/headers';

const API = process.env.API_URL || 'http://localhost:4000/api';

async function authFetch(path: string, method = 'GET', body?: unknown) {
  const token = (await cookies()).get('customer_token')?.value;
  if (!token) throw new Error('Chưa đăng nhập');
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API}${path}`, {
    method, headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || `HTTP ${res.status}`);
  return json;
}

export async function getWishlist() {
  try {
    const data = await authFetch('/wishlist');
    return { success: true, items: data as any[] };
  } catch (e: any) {
    return { success: false, items: [], error: e.message };
  }
}

export async function addToWishlistAction(productId: number) {
  try {
    await authFetch(`/wishlist/${productId}`, 'POST');
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function removeFromWishlistAction(productId: number) {
  try {
    await authFetch(`/wishlist/${productId}`, 'DELETE');
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function checkWishlistAction(productId: number) {
  try {
    const data = await authFetch(`/wishlist/check/${productId}`);
    return { success: true, inWishlist: data.inWishlist as boolean };
  } catch {
    return { success: false, inWishlist: false };
  }
}
