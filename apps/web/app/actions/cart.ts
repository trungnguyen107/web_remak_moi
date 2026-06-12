'use server';

import { cookies } from 'next/headers';

const API = process.env.API_URL || 'http://localhost:4000';

type Price = number | 'Liên hệ';

export interface ServerCartItem {
  id: string;
  name: string;
  price: Price;
  image: string;
  quantity: number;
}

async function cartFetch<T>(method: string, path: string, body?: unknown): Promise<T | null> {
  try {
    const token = (await cookies()).get('customer_token')?.value;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API}/api/cart${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });

    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getServerCart(): Promise<ServerCartItem[]> {
  const result = await cartFetch<ServerCartItem[]>('GET', '');
  return result ?? [];
}

export async function addServerCartItem(productId: number, quantity: number, unitPrice: number): Promise<void> {
  await cartFetch<unknown>('POST', '/items', { productId, quantity, unitPrice });
}

export async function updateServerCartItem(productId: number, quantity: number): Promise<void> {
  await cartFetch<unknown>('PATCH', `/items/${productId}`, { quantity });
}

export async function removeServerCartItem(productId: number): Promise<void> {
  await cartFetch<unknown>('DELETE', `/items/${productId}`);
}

export async function clearServerCart(): Promise<void> {
  await cartFetch<unknown>('DELETE', '');
}

export async function mergeServerCart(items: ServerCartItem[]): Promise<ServerCartItem[]> {
  const result = await cartFetch<ServerCartItem[]>('POST', '/merge', { items });
  return result ?? [];
}
