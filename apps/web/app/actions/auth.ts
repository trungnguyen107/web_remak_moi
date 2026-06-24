'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const API = process.env.API_URL || 'http://localhost:4000/api';

async function post<T>(path: string, body: unknown, token?: string): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
  const json = await res.json();

  if (!res.ok) throw new Error(json.message || json.error || `HTTP ${res.status}`);
  return json as T;
}

async function get<T>(path: string, token?: string): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { headers, cache: 'no-store' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || json.error || `HTTP ${res.status}`);
  return json as T;
}

async function patch<T>(path: string, body: unknown, token?: string): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { method: 'PATCH', headers, body: JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || json.error || `HTTP ${res.status}`);
  return json as T;
}

interface AuthResponse {
  token?: string;
  access_token?: string;
  user: { id: number; email: string; fullName: string; phone?: string; role: string };
}

function extractToken(r: AuthResponse): string {
  return r.access_token ?? r.token ?? '';
}

// ── customer ──────────────────────────────────────────────────────────────────

export async function loginCustomer(data: { email: string; password?: string }) {
  try {
    const r = await post<AuthResponse>('/auth/login/customer', data);
    const token = extractToken(r);
    (await cookies()).set('customer_token', token, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', path: '/', maxAge: 86400 * 7,
    });
    return { success: true, user: r.user };
  } catch (e: any) {
    return { success: false, error: e.message || 'Đăng nhập thất bại' };
  }
}

export async function registerCustomer(data: { email: string; password: string; fullName: string; phone?: string; companyName?: string; taxNumber?: string }) {
  try {
    const r = await post<AuthResponse>('/auth/register', data);
    const token = extractToken(r);
    (await cookies()).set('customer_token', token, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', path: '/', maxAge: 86400 * 7,
    });
    return { success: true, user: r.user };
  } catch (e: any) {
    return { success: false, error: e.message || 'Đăng ký thất bại' };
  }
}

export async function logoutCustomer() {
  (await cookies()).delete('customer_token');
  redirect('/');
}

function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const [, payload] = token.split('.');
    const json = Buffer.from(payload, 'base64url').toString('utf-8');
    const data = JSON.parse(json);
    // reject expired tokens
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getCustomerSession() {
  try {
    const token = (await cookies()).get('customer_token')?.value;
    if (!token) return null;
    const payload = decodeJwtPayload(token);
    if (!payload) return null;
    // Cookie name 'customer_token' already identifies this as a customer session;
    // don't reject tokens whose role field doesn't exactly match 'customer'
    return { sub: payload.sub as number, email: payload.email as string, fullName: payload.fullName as string | undefined, phone: payload.phone as string | undefined, role: 'customer' as const };
  } catch {
    return null;
  }
}

// ── admin ─────────────────────────────────────────────────────────────────────

export async function loginAdmin(data: { email: string; password?: string }) {
  try {
    const r = await post<AuthResponse>('/auth/login/admin', data);
    const token = extractToken(r);
    (await cookies()).set('admin_token', token, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', path: '/', maxAge: 86400,
    });
    return { success: true, user: r.user };
  } catch (e: any) {
    return { success: false, error: e.message || 'Đăng nhập thất bại' };
  }
}

export async function logoutAdmin() {
  (await cookies()).delete('admin_token');
  redirect('/');
}

export async function getAdminSession() {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) return null;
    const user = await get<{ sub: number; email: string; role: string }>('/auth/me', token);
    return user;
  } catch {
    return null;
  }
}

// ── orders (customer) ─────────────────────────────────────────────────────────

export async function validateDiscountAction(code: string, subtotal: number) {
  try {
    const r = await get<{
      id: number; code: string; discountType: string;
      discountValue?: number | null; discountPercent?: number | null;
      maxDiscountAmount?: number | null; description?: string | null;
    }>(`/discounts/validate/${encodeURIComponent(code)}`);
    let discountAmount = 0;
    if (r.discountType === 'percent' && r.discountPercent) {
      discountAmount = Math.round(subtotal * r.discountPercent / 100);
      if (r.maxDiscountAmount) discountAmount = Math.min(discountAmount, r.maxDiscountAmount);
    } else if (r.discountValue) {
      discountAmount = Math.min(r.discountValue, subtotal);
    }
    return { valid: true as const, code: r.code, discountAmount, description: r.description ?? undefined };
  } catch (e: any) {
    return { valid: false as const, error: e.message || 'Mã không hợp lệ' };
  }
}

export async function checkoutAction(data: {
  fullName: string; email: string; phone: string; address: string;
  note?: string; paymentMethod: string; discountCode?: string;
  companyName?: string; taxNumber?: string;
  items: Array<{ id: number; variantId?: number; name: string; quantity: number; price: number }>;
}) {
  try {
    const token = (await cookies()).get('customer_token')?.value;
    const r = await post<{ orderNumber: string; orderId: number; paymentMethod: string }>(
      '/orders/checkout', data, token,
    );
    return { success: true as const, orderNumber: r.orderNumber, orderId: r.orderId, paymentMethod: r.paymentMethod };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi hệ thống' };
  }
}

export async function getCustomerOrders(email: string) {
  try {
    const token = (await cookies()).get('customer_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const orders = await get<any[]>(`/orders/customer/${encodeURIComponent(email)}`, token);
    return { success: true, orders };
  } catch (e: any) {
    return { success: false, orders: [], error: e.message };
  }
}

export async function cancelOrderAction(orderId: number) {
  try {
    const token = (await cookies()).get('customer_token')?.value;
    if (!token) return { success: false, error: 'Chưa đăng nhập' };
    const r = await patch<any>(`/orders/${orderId}/cancel`, {}, token);
    return { success: true, order: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi hệ thống' };
  }
}

// ── categories (admin) ───────────────────────────────────────────────────────

export async function getAdminCategories() {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const data = await get<any[]>('/categories/admin/all', token);
    return { success: true, categories: data };
  } catch (e: any) {
    return { success: false, categories: [], error: e.message };
  }
}

export async function createCategoryAction(data: { name: string; slug: string; type?: string; description?: string }) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await post<any>('/categories/admin', data, token);
    return { success: true, category: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi tạo danh mục' };
  }
}

export async function updateCategoryAction(id: number, data: { name?: string; slug?: string; description?: string }) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await patch<any>(`/categories/admin/${id}`, data, token);
    return { success: true, category: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi cập nhật danh mục' };
  }
}

export async function deleteCategoryAction(id: number) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const res = await fetch(`${API}/categories/admin/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      throw new Error(json.message || `HTTP ${res.status}`);
    }
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi xóa danh mục' };
  }
}

// ── orders (admin) ────────────────────────────────────────────────────────────

export async function getAdminOrders(params?: { status?: string; page?: number }) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const qs = new URLSearchParams();
    if (params?.status && params.status !== 'all') qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    const q = qs.toString();
    const orders = await get<any[]>(`/orders${q ? '?' + q : ''}`, token);
    return { success: true, orders };
  } catch (e: any) {
    return { success: false, orders: [], error: e.message };
  }
}

export async function updateOrderStatusAction(orderId: number, status: string) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await patch<any>(`/orders/${orderId}/status`, { status }, token);
    return { success: true, order: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi cập nhật trạng thái' };
  }
}

export async function updateOrderAction(orderId: number, data: Record<string, unknown>) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await patch<any>(`/orders/${orderId}`, data, token);
    return { success: true, order: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi cập nhật đơn hàng' };
  }
}

export async function deleteOrderAction(orderId: number) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    const res = await fetch(`${API}/orders/${orderId}`, { method: 'DELETE', headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi xóa đơn hàng' };
  }
}

// ── customers (admin) ─────────────────────────────────────────────────────────

export async function getAdminCustomers(page = 1, limit = 20, q?: string) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (q) qs.set('q', q);
    const data = await get<{ data: any[]; meta: { total: number; page: number; limit: number; totalPages: number } }>(
      `/customers/admin/list?${qs}`, token,
    );
    return { success: true, customers: data.data, meta: data.meta };
  } catch (e: any) {
    return { success: false, customers: [], meta: { total: 0, page: 1, limit, totalPages: 1 }, error: e.message };
  }
}

export async function updateCustomerAction(id: number, data: {
  email?: string; phone?: string; fullName?: string; companyName?: string; taxNumber?: string;
}) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await patch<any>(`/customers/admin/${id}`, data, token);
    return { success: true, customer: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi cập nhật khách hàng' };
  }
}

export async function deleteCustomerAction(id: number) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const res = await fetch(`${API}/customers/admin/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      throw new Error(json.message || `HTTP ${res.status}`);
    }
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi xóa khách hàng' };
  }
}

export async function changeCustomerPasswordAction(id: number, password: string) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await patch<any>(`/customers/admin/${id}/password`, { password }, token);
    return { success: true, result: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi đổi mật khẩu' };
  }
}

export async function toggleCustomerActiveAction(customerId: number) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await patch<any>(`/customers/admin/${customerId}/toggle`, {}, token);
    return { success: true, customer: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi cập nhật trạng thái' };
  }
}

// ── customer self-profile ─────────────────────────────────────────────────────

export async function getCustomerProfile() {
  try {
    const token = (await cookies()).get('customer_token')?.value;
    if (!token) return null;
    const data = await get<any>('/customers/me', token);
    return data;
  } catch {
    return null;
  }
}

export async function updateCustomerProfileAction(data: {
  fullName?: string; phone?: string; companyName?: string; taxNumber?: string;
}) {
  try {
    const token = (await cookies()).get('customer_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await patch<any>('/customers/me', data, token);
    return { success: true, profile: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi cập nhật hồ sơ' };
  }
}

export async function changeMyPasswordAction(data: { currentPassword: string; newPassword: string }) {
  try {
    const token = (await cookies()).get('customer_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await patch<any>('/customers/me/password', data, token);
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi đổi mật khẩu' };
  }
}

export async function createCustomerAction(data: {
  email: string; phone?: string; fullName: string; companyName?: string; taxNumber?: string; password?: string;
}) {
  try {
    const token = (await cookies()).get('admin_token')?.value;
    if (!token) throw new Error('Chưa đăng nhập');
    const r = await post<any>('/customers/admin/create', data, token);
    return { success: true, customer: r };
  } catch (e: any) {
    return { success: false, error: e.message || 'Lỗi tạo khách hàng' };
  }
}
