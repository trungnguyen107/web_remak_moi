import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@remak/database';
import { ContactDto, QuotationDto } from './dto/contact.dto';
import { ErpService } from '../erp/erp.service';

@Injectable()
export class ContactService {
  constructor(private readonly erpService: ErpService) {}

  async submitContact(dto: ContactDto) {
    const record = await prisma.contact_messages.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        subject: dto.subject || 'Liên hệ chung',
        message: dto.message,
        status: 'new',
        priority: 'normal',
      },
    });

    return { success: true, id: record.id };
  }

  async submitQuotation(dto: QuotationDto) {
    const refCode = `QT-${Date.now().toString().slice(-6)}`;
    const itemSummary = dto.items
      .map(
        (i) =>
          `• ${i.productName} × ${i.quantity}${i.unit ? ' ' + i.unit : ''}${i.note ? ' (' + i.note + ')' : ''}`,
      )
      .join('\n');

    const message = [
      `YÊU CẦU BÁO GIÁ ${refCode}`,
      '',
      'Danh sách vật tư:',
      itemSummary,
      '',
      dto.projectNote ? `Ghi chú dự án: ${dto.projectNote}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    // 1. Lưu local trước — luôn thành công dù ERPNext có lỗi
    const record = await prisma.contact_messages.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        subject: `Yêu cầu báo giá ${refCode}`,
        message,
        status: 'new',
        priority: 'high',
      },
    });

    // 2. Đẩy sang ERPNext bất đồng bộ (fire-and-forget, không block response)
    this.pushToErpAsync(dto, refCode).catch(() => {/* lỗi đã log trong ErpService */});

    return { success: true, id: record.id, refCode };
  }

  async adminList(opts: { page: number; limit: number; status?: string }) {
    const { page, limit, status } = opts;
    const where: any = {};
    if (status && status !== 'all') where.status = status;

    const [items, total] = await Promise.all([
      prisma.contact_messages.findMany({
        where,
        orderBy: [{ priority: 'desc' }, { created_at: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.contact_messages.count({ where }),
    ]);

    return {
      data: items.map((m: any) => ({
        id: m.id, name: m.name, email: m.email, phone: m.phone,
        subject: m.subject, message: m.message, status: m.status,
        priority: m.priority, replyMessage: m.reply_message,
        createdAt: m.created_at, repliedAt: m.replied_at,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async updateStatus(id: number, data: { status: string; replyMessage?: string }) {
    const msg = await prisma.contact_messages.findUnique({ where: { id } });
    if (!msg) throw new NotFoundException('Không tìm thấy tin nhắn');
    const updated = await prisma.contact_messages.update({
      where: { id },
      data: {
        status: data.status as any,
        ...(data.replyMessage !== undefined && { reply_message: data.replyMessage }),
        ...(data.status === 'replied' && { replied_at: new Date() }),
      },
    });
    return { id: updated.id, status: updated.status };
  }

  // Xây dựng payload ERPNext và gọi push
  private async pushToErpAsync(dto: QuotationDto, refCode: string) {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

    // Lấy erp_item_code và giá cho từng item có productId
    const erpItems = await Promise.all(
      dto.items.map(async (item) => {
        let itemCode = item.productName; // fallback
        let rate = 0;
        let uom = item.unit || 'Cái';

        if (item.productId) {
          const product = await prisma.products.findUnique({
            where: { id: item.productId },
            select: { erp_item_code: true, sku: true, price: true, attributes: true },
          });
          if (product) {
            itemCode = product.erp_item_code || product.sku || item.productName;
            rate = product.price ? Number(product.price) : 0;
            // Đọc unit từ attributes nếu có
            const attrs = product.attributes as any;
            if (attrs?.unit) uom = attrs.unit;
          }
        }

        return {
          item_code: itemCode,
          qty: item.quantity,
          uom,
          rate,
          discount_percentage: 0,
        };
      }),
    );

    await this.erpService.pushQuotationToErp({
      customer_name: dto.name,
      phone: dto.phone || '',
      email: dto.email,
      items: erpItems,
      note: `[${refCode}] ${dto.projectNote || 'Đơn từ website'}`,
      transaction_date: today,
    });
  }
}
