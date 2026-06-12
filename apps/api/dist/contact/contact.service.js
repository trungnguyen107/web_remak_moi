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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
const erp_service_1 = require("../erp/erp.service");
let ContactService = class ContactService {
    erpService;
    constructor(erpService) {
        this.erpService = erpService;
    }
    async submitContact(dto) {
        const record = await database_1.prisma.contact_messages.create({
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
    async submitQuotation(dto) {
        const refCode = `QT-${Date.now().toString().slice(-6)}`;
        const itemSummary = dto.items
            .map((i) => `• ${i.productName} × ${i.quantity}${i.unit ? ' ' + i.unit : ''}${i.note ? ' (' + i.note + ')' : ''}`)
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
        const record = await database_1.prisma.contact_messages.create({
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
        this.pushToErpAsync(dto, refCode).catch(() => { });
        return { success: true, id: record.id, refCode };
    }
    async adminList(opts) {
        const { page, limit, status } = opts;
        const where = {};
        if (status && status !== 'all')
            where.status = status;
        const [items, total] = await Promise.all([
            database_1.prisma.contact_messages.findMany({
                where,
                orderBy: [{ priority: 'desc' }, { created_at: 'desc' }],
                skip: (page - 1) * limit,
                take: limit,
            }),
            database_1.prisma.contact_messages.count({ where }),
        ]);
        return {
            data: items.map((m) => ({
                id: m.id, name: m.name, email: m.email, phone: m.phone,
                subject: m.subject, message: m.message, status: m.status,
                priority: m.priority, replyMessage: m.reply_message,
                createdAt: m.created_at, repliedAt: m.replied_at,
            })),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async updateStatus(id, data) {
        const msg = await database_1.prisma.contact_messages.findUnique({ where: { id } });
        if (!msg)
            throw new common_1.NotFoundException('Không tìm thấy tin nhắn');
        const updated = await database_1.prisma.contact_messages.update({
            where: { id },
            data: {
                status: data.status,
                ...(data.replyMessage !== undefined && { reply_message: data.replyMessage }),
                ...(data.status === 'replied' && { replied_at: new Date() }),
            },
        });
        return { id: updated.id, status: updated.status };
    }
    async pushToErpAsync(dto, refCode) {
        const today = new Date().toISOString().slice(0, 10);
        const erpItems = await Promise.all(dto.items.map(async (item) => {
            let itemCode = item.productName;
            let rate = 0;
            let uom = item.unit || 'Cái';
            if (item.productId) {
                const product = await database_1.prisma.products.findUnique({
                    where: { id: item.productId },
                    select: { erp_item_code: true, sku: true, price: true, attributes: true },
                });
                if (product) {
                    itemCode = product.erp_item_code || product.sku || item.productName;
                    rate = product.price ? Number(product.price) : 0;
                    const attrs = product.attributes;
                    if (attrs?.unit)
                        uom = attrs.unit;
                }
            }
            return {
                item_code: itemCode,
                qty: item.quantity,
                uom,
                rate,
                discount_percentage: 0,
            };
        }));
        await this.erpService.pushQuotationToErp({
            customer_name: dto.name,
            phone: dto.phone || '',
            email: dto.email,
            items: erpItems,
            note: `[${refCode}] ${dto.projectNote || 'Đơn từ website'}`,
            transaction_date: today,
        });
    }
};
exports.ContactService = ContactService;
exports.ContactService = ContactService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [erp_service_1.ErpService])
], ContactService);
//# sourceMappingURL=contact.service.js.map