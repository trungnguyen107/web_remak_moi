"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var OrdersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = exports.CheckoutDto = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
const erp_service_1 = require("../erp/erp.service");
class CheckoutDto {
    fullName;
    phone;
    email;
    address;
    note;
    paymentMethod;
    discountCode;
    companyName;
    taxNumber;
    items;
}
exports.CheckoutDto = CheckoutDto;
let OrdersService = OrdersService_1 = class OrdersService {
    erpService;
    logger = new common_1.Logger(OrdersService_1.name);
    constructor(erpService) {
        this.erpService = erpService;
    }
    async checkout(dto, userId) {
        if (!dto.items || dto.items.length === 0) {
            throw new common_1.BadRequestException('Giỏ hàng trống');
        }
        let customerId = userId;
        const guestEmail = dto.email || `guest_${Date.now()}@no-email.remak.vn`;
        if (!customerId) {
            let customer = await database_1.prisma.customers.findFirst({
                where: {
                    OR: [
                        { email: guestEmail },
                        ...(dto.phone ? [{ phone: dto.phone }] : []),
                    ]
                }
            });
            if (!customer) {
                customer = await database_1.prisma.customers.create({
                    data: {
                        email: guestEmail,
                        phone: dto.phone,
                        full_name: dto.fullName,
                        company_name: dto.companyName,
                        tax_number: dto.taxNumber,
                    }
                });
            }
            else {
                await database_1.prisma.customers.update({
                    where: { id: customer.id },
                    data: {
                        company_name: dto.companyName || customer.company_name,
                        tax_number: dto.taxNumber || customer.tax_number,
                    }
                }).catch(() => { });
            }
            customerId = customer.id;
        }
        else {
            if (dto.companyName || dto.taxNumber) {
                await database_1.prisma.customers.update({
                    where: { id: customerId },
                    data: {
                        company_name: dto.companyName,
                        tax_number: dto.taxNumber,
                    }
                }).catch(() => { });
            }
        }
        let discountCodeId = null;
        let discountRecord = null;
        if (dto.discountCode) {
            const dc = await database_1.prisma.discount_codes.findFirst({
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
        const rawItems = dto.items || [];
        const productIds = rawItems.map(i => parseInt(i.id, 10));
        const now2 = new Date();
        const flashSaleProducts = await database_1.prisma.flash_sale_products.findMany({
            where: {
                product_id: { in: productIds },
                flash_sales: { is_active: true, start_time: { lte: now2 }, end_time: { gte: now2 } },
            },
            select: { product_id: true, flash_price: true },
        });
        const flashPriceMap = new Map();
        for (const fsp of flashSaleProducts) {
            if (fsp.flash_price !== null && fsp.flash_price !== undefined) {
                flashPriceMap.set(fsp.product_id, Number(fsp.flash_price));
            }
        }
        const items = rawItems.map(item => {
            const pid = parseInt(item.id, 10);
            const flash = flashPriceMap.get(pid);
            return { id: item.id, variantId: item.variantId, name: item.name, quantity: item.quantity, price: flash !== undefined ? flash : (item.price || 0) };
        });
        const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        let discountAmount = 0;
        if (discountRecord) {
            if (discountRecord.discount_type === 'percent' && discountRecord.discount_percent) {
                discountAmount = Math.round(subtotal * Number(discountRecord.discount_percent) / 100);
                if (discountRecord.max_discount_amount)
                    discountAmount = Math.min(discountAmount, Number(discountRecord.max_discount_amount));
            }
            else if (discountRecord.discount_value) {
                discountAmount = Number(discountRecord.discount_value);
            }
        }
        const totalAmount = Math.max(0, subtotal - discountAmount);
        const products = await database_1.prisma.products.findMany({
            where: { id: { in: productIds } },
            select: { id: true, sku: true, erp_item_code: true }
        });
        const variantIds = items.map(i => i.variantId).filter((v) => typeof v === 'number');
        const variants = variantIds.length > 0 ? await database_1.prisma.product_variants.findMany({
            where: { id: { in: variantIds } },
            select: { id: true, sku: true, erp_item_code: true }
        }) : [];
        const erpItems = items
            .map(item => {
            let erpCode = null;
            if (item.variantId) {
                const dbVariant = variants.find((v) => v.id === item.variantId);
                erpCode = dbVariant?.erp_item_code;
            }
            if (!erpCode) {
                const dbProduct = products.find((p) => p.id === parseInt(item.id, 10));
                erpCode = dbProduct?.erp_item_code;
            }
            if (!erpCode)
                return null;
            return { item_code: erpCode, qty: item.quantity, uom: 'Kiện', rate: Number(item.price) || 0, discount_percentage: 0 };
        })
            .filter((x) => x !== null);
        let erpQuotationId = null;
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
                const msg = erpResult?.message;
                if (msg && typeof msg === 'object' && typeof msg.quotation === 'string') {
                    erpQuotationId = msg.quotation;
                }
                else if (typeof msg === 'string') {
                    erpQuotationId = msg;
                }
                if (erpQuotationId) {
                    this.logger.log(`ERP báo giá: ${erpQuotationId}`);
                }
                else {
                    this.logger.warn(`pushQuotationToErp: không lấy được BG number, result=${JSON.stringify(erpResult)}`);
                }
            }
            catch (error) {
                this.logger.error('Lỗi khi push ERP (tiếp tục tạo đơn):', error);
            }
        }
        const orderNumber = erpQuotationId ?? `ORD-${Date.now()}`;
        try {
            const order = await database_1.prisma.orders.create({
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
                            product_id: parseInt(item.id, 10),
                            variant_id: item.variantId ? parseInt(item.variantId, 10) : null,
                            product_name: item.name,
                            quantity: parseInt(item.quantity, 10),
                            unit_price: parseFloat(item.price) || 0,
                            line_total: (parseFloat(item.price) || 0) * parseInt(item.quantity, 10),
                        }))
                    }
                },
                include: {
                    order_items: true
                }
            });
            await database_1.prisma.payments.create({
                data: {
                    order_id: order.id,
                    payment_method: dto.paymentMethod || 'cod',
                    amount: totalAmount,
                    status: dto.paymentMethod === 'cod' ? 'pending' : 'awaiting',
                }
            });
            this.logger.log(`Tạo đơn hàng thành công: ${orderNumber}`);
            this.postCheckout(customerId, items, totalAmount, discountCodeId).catch(e => this.logger.error('post-checkout error', e));
            return {
                success: true,
                orderNumber: order.order_number,
                orderId: order.id,
                paymentMethod: dto.paymentMethod || 'cod',
                message: 'Đặt hàng thành công'
            };
        }
        catch (e) {
            this.logger.error('Checkout error', e);
            throw new common_1.BadRequestException(e.message || 'Lỗi hệ thống');
        }
    }
    async postCheckout(customerId, items, totalAmount, discountCodeId) {
        if (discountCodeId) {
            await database_1.prisma.discount_codes.update({
                where: { id: discountCodeId },
                data: { used_count: { increment: 1 } },
            }).catch(() => { });
        }
        await Promise.all(items.map(item => {
            if (item.variantId) {
                return database_1.prisma.product_variants.updateMany({
                    where: { id: parseInt(item.variantId, 10) },
                    data: { stock_quantity: { decrement: parseInt(item.quantity, 10) } },
                }).catch(() => { });
            }
            else {
                return database_1.prisma.products.updateMany({
                    where: { id: parseInt(item.id, 10) },
                    data: { stock_quantity: { decrement: parseInt(item.quantity, 10) } },
                }).catch(() => { });
            }
        }));
        await database_1.prisma.customers.update({
            where: { id: customerId },
            data: { total_orders: { increment: 1 }, total_spent: { increment: totalAmount } },
        }).catch(() => { });
    }
    async getOrders() {
        return database_1.prisma.orders.findMany({
            orderBy: { created_at: 'desc' },
            include: {
                order_items: true,
                payments: true,
            }
        });
    }
    async getOrdersByEmail(email) {
        return database_1.prisma.orders.findMany({
            where: { customer_email: email },
            orderBy: { created_at: 'desc' },
            include: {
                order_items: true,
                payments: true,
            }
        });
    }
    async getOrderById(id) {
        return database_1.prisma.orders.findUnique({
            where: { id },
            include: {
                order_items: true,
                payments: true,
            }
        });
    }
    async updateOrderStatus(id, status) {
        const VALID = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!VALID.includes(status)) {
            throw new common_1.BadRequestException(`Trạng thái không hợp lệ: ${status}`);
        }
        return database_1.prisma.orders.update({
            where: { id },
            data: { status, updated_at: new Date() },
            include: { order_items: true, payments: true },
        });
    }
    async updateOrderDetails(id, dto) {
        return database_1.prisma.orders.update({
            where: { id },
            data: { ...dto, updated_at: new Date() },
            include: { order_items: true, payments: true },
        });
    }
    async deleteOrder(id) {
        await database_1.prisma.order_items.deleteMany({ where: { order_id: id } });
        await database_1.prisma.payments.deleteMany({ where: { order_id: id } });
        return database_1.prisma.orders.delete({ where: { id } });
    }
    async cancelByCustomer(orderId, customerEmail) {
        const order = await database_1.prisma.orders.findUnique({ where: { id: orderId } });
        if (!order)
            throw new common_1.BadRequestException('Đơn hàng không tồn tại');
        if (order.customer_email !== customerEmail)
            throw new common_1.BadRequestException('Không có quyền hủy đơn hàng này');
        if (order.status !== 'pending')
            throw new common_1.BadRequestException('Chỉ có thể hủy đơn hàng đang chờ xử lý');
        return database_1.prisma.orders.update({
            where: { id: orderId },
            data: { status: 'cancelled', updated_at: new Date() },
            include: { order_items: true, payments: true },
        });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = OrdersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [erp_service_1.ErpService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map