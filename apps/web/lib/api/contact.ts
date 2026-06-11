import { apiPost } from './client';

export function submitContact(data: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}): Promise<{ success: boolean; id: number }> {
  return apiPost('/contact', data);
}

export function submitQuotation(data: {
  name: string;
  email: string;
  phone?: string;
  items: Array<{
    productName: string;
    quantity: number;
    unit?: string;
    note?: string;
  }>;
  projectNote?: string;
}): Promise<{ success: boolean; id: number; refCode: string }> {
  return apiPost('/contact/quotation', data);
}
