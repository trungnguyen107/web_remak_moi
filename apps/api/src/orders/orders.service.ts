import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { prisma } from '@remak/database';
import { ErpService } from '../erp/erp.service';

export class CheckoutDto {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  note?: string;
  paymentMethod: string;
  discountCode?: string;
  companyName?: string;
  taxNumber?: string;
  items: Array<{
    id: number;
    variantId?: number;
    name: string;
    quantity: number;
    price: number;
  }>;
}

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(private readonly erpService: ErpService) {}

  async checkout(dto: CheckoutDto, userId?: number) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Giỏ hàng trống');
    }

    // 1. Find or create customer
    let customerId = userId; // if user is logged in
    
    const guestEmail = dto.email || `guest_${Date.now()}@no-email.remak.vn`;

    if (!customerId) {
      let customer = await prisma.customers.findFirst({
        where: {
          OR: [
            { email: guestEmail },
            ...(dto.phone ? [{ phone: dto.phone }] : []),
          ]
        }
      });

      if (!customer) {
        customer = await prisma.customers.create({
          data: {
            email: guestEmail,
            phone: dto.phone,
            full_name: dto.fullName,
            company_name: dto.companyName,
            tax_number: dto.taxNumber,
          }
        });
      } else {
        await prisma.customers.update({
          where: { id: customer.id },
          data: {
            company_name: dto.companyName || customer.company_name,
            tax_number: dto.taxNumber || customer.tax_number,
          }
        }).catch(() => {});
      }
      customerId = customer.id;
    } else {
      if (dto.companyName || dto.taxNumber) {
        await prisma.customers.update({
          where: { id: customerId },
          data: {
            company_name: dto.companyName,
            tax_number: dto.taxNumber,
          }
        }).catch(() => {});
      }
    }

    // 2. Validate discount code (chỉ validate, chưa tính amount)
    let discountCodeId: number | null = null;
    let discountRecord: any = null;
    if (dto.discountCode) {
      const dc = await prisma.discount_codes.findFirst({
        where: { code: { equals: dto.discountCode, mode: 'insensitive' }, is_active: true },
      });
      if (dc) {
        const now = new Date();
        const valid = (!dc.valid_from || dc.valid_from <= now) &&
                      (!dc.valid_until || dc.valid_until >= now) &&
                      (!dc.usage_limit || (dc.used_count ?? 0) < dc.usage_limit);
        if (valid) {
          discountCodeId = dc.id;
          discountRecord = dc;
        }
      }
    }

    // 3. Apply flash sale prices (server-side override)
    const rawItems = dto.items || [];
    const productIds = rawItems.map(i => parseInt(i.id as any, 10));
    const now2 = new Date();
    const flashSaleProducts = await prisma.flash_sale_products.findMany({
      where: {
        product_id: { in: productIds },
        flash_sales: { is_active: true, start_time: { lte: now2 }, end_time: { gte: now2 } },
      },
      select: { product_id: true, flash_price: true },
    });
    const flashPriceMap = new Map<number, number>();
    for (const fsp of flashSaleProducts) {
      if (fsp.flash_price !== null && fsp.flash_price !== undefined) {
        flashPriceMap.set(fsp.product_id, Number(fsp.flash_price));
      }
    }

    const items: Array<{ id: number; variantId?: number; name: string; quantity: number; price: number }> = rawItems.map(item => {
      const pid = parseInt(item.id as any, 10);
      const flash = flashPriceMap.get(pid);
      return { id: item.id, variantId: item.variantId, name: item.name, quantity: item.quantity, price: flash !== undefined ? flash : (item.price || 0) };
    });

    // 4. Calculate totals (discount trên subtotal sau khi áp flash price)
    const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    let discountAmount = 0;
    if (discountRecord) {
      if (discountRecord.discount_type === 'percent' && discountRecord.discount_percent) {
        discountAmount = Math.round(subtotal * Number(discountRecord.discount_percent) / 100);
        if (discountRecord.max_discount_amount) discountAmount = Math.min(discountAmount, Number(discountRecord.max_discount_amount));
      } else if (discountRecord.discount_value) {
        discountAmount = Number(discountRecord.discount_value);
      }
    }
    const totalAmount = Math.max(0, subtotal - discountAmount);

    // ── Pre-fetch ERP item codes ────────────────────────────────────────────
    const products = await prisma.products.findMany({
      where: { id: { in: productIds } },
      select: { id: true, sku: true, erp_item_code: true }
    });
    const variantIds = items.map(i => i.variantId).filter((v): v is number => typeof v === 'number');
    const variants = variantIds.length > 0 ? await prisma.product_variants.findMany({
      where: { id: { in: variantIds } },
      select: { id: true, sku: true, erp_item_code: true }
    }) : [];

    const erpItems = items
      .map(item => {
        let erpCode: string | null | undefined = null;
        if (item.variantId) {
          const dbVariant = variants.find((v: any) => v.id === item.variantId);
          erpCode = dbVariant?.erp_item_code;
        }
        if (!erpCode) {
          const dbProduct = products.find((p: any) => p.id === parseInt(item.id as any, 10));
          erpCode = dbProduct?.erp_item_code;
        }
        if (!erpCode) return null;
        return { item_code: erpCode, qty: item.quantity, uom: 'Kiện', rate: Number(item.price) || 0, discount_percentage: 0 };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    // ── Push to ERP first to get BG quotation number ────────────────────────
    let erpQuotationId: string | null = null;
    if (erpItems.length > 0) {
      try {
        const erpPayload = {
          customer_name: dto.fullName,
          company_name: dto.companyName,
          tax_number: dto.taxNumber,
          phone: dto.phone,
          email: dto.email,
          items: erpItems,
          note: dto.note,
          delivery_address: dto.address,
          transaction_date: new Date().toISOString().split('T')[0],
          payment_method: dto.paymentMethod,
          total_amount: totalAmount,
        };
        const erpResult = await this.erpService.pushQuotationToErp(erpPayload);
        // Response: { message: { quotation: "BG260623xxx", ... } }
        const msg = erpResult?.message;
        if (msg && typeof msg === 'object' && typeof msg.quotation === 'string') {
          erpQuotationId = msg.quotation;
        } else if (typeof msg === 'string') {
          erpQuotationId = msg;
        }
        if (erpQuotationId) {
          this.logger.log(`ERP báo giá: ${erpQuotationId}`);
        } else {
          this.logger.warn(`pushQuotationToErp: không lấy được BG number, result=${JSON.stringify(erpResult)}`);
        }
      } catch (error) {
        this.logger.error('Lỗi khi push ERP (tiếp tục tạo đơn):', error);
      }
    }

    // Dùng BG number nếu có, fallback về ORD-xxx
    const orderNumber = erpQuotationId ?? `ORD-${Date.now()}`;

    try {
      // 3. Create order in database
      const order = await prisma.orders.create({
        data: {
          order_number: orderNumber,
          customer_id: customerId,
          customer_name: dto.fullName,
          customer_email: guestEmail,
          customer_phone: dto.phone,
          shipping_address: dto.address,
          subtotal,
          discount_amount: discountAmount,
          total_amount: totalAmount,
          notes: dto.note,
          payment_status: 'unpaid',
          status: 'pending',
          ...(discountCodeId && { discount_code_id: discountCodeId }),
          ...(erpQuotationId && { erp_quotation_id: erpQuotationId }),
          order_items: {
            create: items.map(item => ({
              product_id: parseInt(item.id as any, 10),
              variant_id: item.variantId ? parseInt(item.variantId as any, 10) : null,
              product_name: item.name,
              quantity: parseInt(item.quantity as any, 10),
              unit_price: parseFloat(item.price as any) || 0,
              line_total: (parseFloat(item.price as any) || 0) * parseInt(item.quantity as any, 10),
            }))
          }
        },
        include: {
          order_items: true
        }
      });

      // 4. Create payment record
      await prisma.payments.create({
        data: {
          order_id: order.id,
          payment_method: dto.paymentMethod || 'cod',
          amount: totalAmount,
          status: dto.paymentMethod === 'cod' ? 'pending' : 'awaiting',
        }
      });

      this.logger.log(`Tạo đơn hàng thành công: ${orderNumber}`);

      // Post-processing: cập nhật stock + customer stats (fire-and-forget)
      this.postCheckout(customerId!, items, totalAmount, discountCodeId).catch(e =>
        this.logger.error('post-checkout error', e),
      );

      return {
        success: true,
        orderNumber: order.order_number,
        orderId: order.id,
        paymentMethod: dto.paymentMethod || 'cod',
        message: 'Đặt hàng thành công'
      };
    } catch (e: any) {
      this.logger.error('Checkout error', e);
      throw new BadRequestException(e.message || 'Lỗi hệ thống');
    }
  }

  private async postCheckout(customerId: number, items: any[], totalAmount: number, discountCodeId?: number | null) {
    if (discountCodeId) {
      await prisma.discount_codes.update({
        where: { id: discountCodeId },
        data: { used_count: { increment: 1 } },
      }).catch(() => {});
    }
    // Trừ stock
    await Promise.all(
      items.map(item => {
        if (item.variantId) {
          return prisma.product_variants.updateMany({
            where: { id: parseInt(item.variantId as any, 10) },
            data: { stock_quantity: { decrement: parseInt(item.quantity as any, 10) } },
          }).catch(() => {});
        } else {
          return prisma.products.updateMany({
            where: { id: parseInt(item.id as any, 10) },
            data: { stock_quantity: { decrement: parseInt(item.quantity as any, 10) } },
          }).catch(() => {});
        }
      }),
    );
    // Cập nhật stats khách hàng
    await prisma.customers.update({
      where: { id: customerId },
      data: { total_orders: { increment: 1 }, total_spent: { increment: totalAmount } },
    }).catch(() => {});
  }

  async getOrders() {
    return prisma.orders.findMany({
      orderBy: { created_at: 'desc' },
      include: {
        order_items: true,
        payments: true,
      }
    });
  }

  async getOrdersByEmail(email: string) {
    return prisma.orders.findMany({
      where: { customer_email: email },
      orderBy: { created_at: 'desc' },
      include: {
        order_items: true,
        payments: true,
      }
    });
  }

  async getOrderById(id: number) {
    return prisma.orders.findUnique({
      where: { id },
      include: {
        order_items: true,
        payments: true,
      }
    });
  }

  async updateOrderStatus(id: number, status: string) {
    const VALID = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!VALID.includes(status)) {
      throw new BadRequestException(`Trạng thái không hợp lệ: ${status}`);
    }
    return prisma.orders.update({
      where: { id },
      data: { status, updated_at: new Date() },
      include: { order_items: true, payments: true },
    });
  }

  async updateOrderDetails(id: number, dto: { shipping_address?: string; notes?: string; customer_name?: string; customer_phone?: string; customer_email?: string }) {
    return prisma.orders.update({
      where: { id },
      data: { ...dto, updated_at: new Date() },
      include: { order_items: true, payments: true },
    });
  }

  async deleteOrder(id: number) {
    // Delete related records first (order_items, payments)
    await prisma.order_items.deleteMany({ where: { order_id: id } });
    await prisma.payments.deleteMany({ where: { order_id: id } });
    return prisma.orders.delete({ where: { id } });
  }

  async cancelByCustomer(orderId: number, customerEmail: string) {
    const order = await prisma.orders.findUnique({ where: { id: orderId } });
    if (!order) throw new BadRequestException('Đơn hàng không tồn tại');
    if (order.customer_email !== customerEmail) throw new BadRequestException('Không có quyền hủy đơn hàng này');
    if (order.status !== 'pending') throw new BadRequestException('Chỉ có thể hủy đơn hàng đang chờ xử lý');
    return prisma.orders.update({
      where: { id: orderId },
      data: { status: 'cancelled', updated_at: new Date() },
      include: { order_items: true, payments: true },
    });
  }
}
