'use server';

import { cookies } from 'next/headers';

const API = process.env.API_URL || 'http://localhost:4000/api';

async function adminFetch<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get('admin_token')?.value;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...opts, headers: { ...headers, ...(opts.headers as any) }, cache: 'no-store' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || json.error || `HTTP ${res.status}`);
  return json as T;
}

// ── Analytics ─────────────────────────────────────────────────────────────────
export async function getAnalyticsDashboard() {
  try {
    const data = await adminFetch<any>('/analytics/dashboard');
    return { success: true, data };
  } catch (e: any) {
    return { success: false, data: null, error: e.message };
  }
}

// ── Contact Messages ──────────────────────────────────────────────────────────
export async function getContactMessages(page = 1, status?: string) {
  try {
    const qs = new URLSearchParams({ page: String(page), limit: '20' });
    if (status && status !== 'all') qs.set('status', status);
    const data = await adminFetch<any>(`/contact/admin/list?${qs}`);
    return { success: true, messages: data.data, meta: data.meta };
  } catch (e: any) {
    return { success: false, messages: [], meta: { total: 0, page: 1, limit: 20, totalPages: 1 }, error: e.message };
  }
}

export async function updateContactStatusAction(id: number, status: string, replyMessage?: string) {
  try {
    const data = await adminFetch<any>(`/contact/admin/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, replyMessage }),
    });
    return { success: true, data };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ── Discount Codes ────────────────────────────────────────────────────────────
export async function getDiscounts(page = 1, q?: string) {
  try {
    const qs = new URLSearchParams({ page: String(page), limit: '20' });
    if (q) qs.set('q', q);
    const data = await adminFetch<any>(`/discounts?${qs}`);
    return { success: true, discounts: data.data, meta: data.meta };
  } catch (e: any) {
    return { success: false, discounts: [], meta: { total: 0, page: 1, limit: 20, totalPages: 1 }, error: e.message };
  }
}

export async function createDiscountAction(data: any) {
  try {
    const r = await adminFetch<any>('/discounts', { method: 'POST', body: JSON.stringify(data) });
    return { success: true, discount: r };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateDiscountAction(id: number, data: any) {
  try {
    const r = await adminFetch<any>(`/discounts/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
    return { success: true, discount: r };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function deleteDiscountAction(id: number) {
  try {
    await adminFetch<any>(`/discounts/${id}`, { method: 'DELETE' });
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ── Flash Sales ───────────────────────────────────────────────────────────────
export async function getFlashSales(page = 1) {
  try {
    const data = await adminFetch<any>(`/flash-sales?page=${page}&limit=20`);
    return { success: true, flashSales: data.data, meta: data.meta };
  } catch (e: any) {
    return { success: false, flashSales: [], meta: { total: 0, page: 1, limit: 20, totalPages: 1 }, error: e.message };
  }
}

export async function createFlashSaleAction(data: any) {
  try {
    const r = await adminFetch<any>('/flash-sales', { method: 'POST', body: JSON.stringify(data) });
    return { success: true, flashSale: r };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateFlashSaleAction(id: number, data: any) {
  try {
    const r = await adminFetch<any>(`/flash-sales/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
    return { success: true, flashSale: r };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function deleteFlashSaleAction(id: number) {
  try {
    await adminFetch<any>(`/flash-sales/${id}`, { method: 'DELETE' });
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}
