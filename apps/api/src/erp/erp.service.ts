import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { prisma } from '@remak/database';
import { PriceSyncDto } from './dto/price-sync.dto';

@Injectable()
export class ErpService {
  private readonly logger = new Logger(ErpService.name);

  constructor(private readonly config: ConfigService) {}

  // ─── Nhận giá từ ERPNext ────────────────────────────────────────────────
  async syncPrices(dto: PriceSyncDto) {
    let updated = 0;
    let notFound = 0;

    for (const item of dto.prices) {
      // Khớp theo erp_item_code trước, nếu không thì theo sku
      const product = await prisma.products.findFirst({
        where: {
          OR: [
            { erp_item_code: item.item_code },
            { sku: item.item_code },
          ],
        },
        select: { id: true },
      });

      if (!product) {
        this.logger.warn(`syncPrices: item_code "${item.item_code}" không tìm thấy sản phẩm`);
        notFound++;
        continue;
      }

      await prisma.products.update({
        where: { id: product.id },
        data: {
          price: item.price_list_rate,
          // Lưu item_code ERP để mapping lần sau
          erp_item_code: item.item_code,
        },
      });
      updated++;
    }

    this.logger.log(`syncPrices: ${updated} cập nhật, ${notFound} không tìm thấy`);
    return {
      success: true,
      synced_at: dto.synced_at,
      result: { updated, notFound, total: dto.prices.length },
    };
  }

  // ─── Đẩy báo giá sang ERPNext ──────────────────────────────────────────
  async pushQuotationToErp(payload: {
    customer_name: string;
    phone: string;
    email?: string;
    items: Array<{
      item_code: string;
      qty: number;
      uom: string;
      rate: number;
      warehouse?: string;
      discount_percentage?: number;
    }>;
    note?: string;
    delivery_address?: string;
    transaction_date: string;
  }) {
    const erpUrl = this.config.get<string>('ERPNEXT_URL');
    const apiKey = this.config.get<string>('ERPNEXT_API_KEY');
    const apiSecret = this.config.get<string>('ERPNEXT_API_SECRET');
    const defaultWarehouse = this.config.get<string>('ERPNEXT_DEFAULT_WAREHOUSE') || 'Kho Hà Nội';
    const company = this.config.get<string>('ERPNEXT_COMPANY') || 'CTY REMAK';

    if (!erpUrl || !apiKey || !apiSecret) {
      this.logger.warn('pushQuotationToErp: ERPNEXT_URL/API_KEY/API_SECRET chưa cấu hình — bỏ qua push');
      return null;
    }

    const body = {
      phone: payload.phone,
      customer_name: payload.customer_name,
      items: payload.items.map((i) => ({
        item_code: i.item_code,
        qty: i.qty,
        uom: i.uom || 'Cái',
        rate: i.rate,
        warehouse: i.warehouse || defaultWarehouse,
        discount_percentage: i.discount_percentage ?? 0,
      })),
      delivery_address_line1: payload.delivery_address || '',
      transaction_date: payload.transaction_date,
      selling_price_list: 'Giá bán lẻ',
      company,
      note: payload.note || 'Đơn từ website',
    };

    try {
      const res = await fetch(
        `${erpUrl}/api/method/remak.remak.api.quotation.create_quotation_from_website`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `token ${apiKey}:${apiSecret}`,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(10_000), // 10s timeout
        },
      );

      if (!res.ok) {
        const text = await res.text();
        this.logger.error(`pushQuotationToErp: ERPNext trả lỗi ${res.status}: ${text.slice(0, 200)}`);
        return null;
      }

      const result = await res.json();
      this.logger.log(`pushQuotationToErp: OK — ${JSON.stringify(result)}`);
      return result;
    } catch (err: any) {
      this.logger.error(`pushQuotationToErp: lỗi kết nối ERPNext — ${err.message}`);
      return null;
    }
  }
}
