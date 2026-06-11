'use server';

import {
  submitContact as apiSubmitContact,
  submitQuotation as apiSubmitQuotation,
} from '../../lib/api/contact';

export async function submitContactForm(data: {
  name: string;
  phone: string;
  email: string;
  need: string;
}) {
  try {
    await apiSubmitContact({
      name: data.name,
      email: data.email || 'no-email@remak.vn',
      phone: data.phone,
      subject: 'Liên hệ từ website',
      message: data.need,
    });
    return {
      success: true,
      message: 'Yêu cầu của bạn đã được gửi thành công. Chúng tôi sẽ liên hệ sớm nhất!',
    };
  } catch (error: any) {
    console.error('submitContactForm error:', error);
    return { success: false, error: 'Có lỗi xảy ra khi gửi, xin vui lòng thử lại.' };
  }
}

export async function submitQuotation(
  data: { fullName: string; email: string; phone: string; company?: string; notes?: string },
  items: Array<{ name: string; price: number; quantity: number }>,
) {
  try {
    const quotationNumber = `QT-${Date.now().toString().slice(-6)}`;
    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const total = subtotal * 1.1;

    const result = await apiSubmitQuotation({
      name: data.fullName,
      email: data.email || 'no-email@remak.vn',
      phone: data.phone,
      items: items.map((item) => ({
        productName: item.name,
        quantity: item.quantity,
        note: `${new Intl.NumberFormat('vi-VN').format(item.price)} VNĐ/cái`,
      })),
      projectNote: [
        data.company ? `Công ty: ${data.company}` : '',
        data.notes ? `Ghi chú: ${data.notes}` : '',
        `Tổng cộng (VAT 10%): ${new Intl.NumberFormat('vi-VN').format(total)} VNĐ`,
      ]
        .filter(Boolean)
        .join('\n'),
    });

    return {
      success: true,
      message: 'Yêu cầu báo giá đã được tạo thành công!',
      quotationNumber: result.refCode || quotationNumber,
    };
  } catch (error: any) {
    console.error('submitQuotation error:', error);
    return { success: false, error: 'Lỗi hệ thống khi tạo báo giá.' };
  }
}
