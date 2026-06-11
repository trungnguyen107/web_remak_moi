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
var ErpService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErpService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const database_1 = require("@remak/database");
let ErpService = ErpService_1 = class ErpService {
    config;
    logger = new common_1.Logger(ErpService_1.name);
    constructor(config) {
        this.config = config;
    }
    async syncPrices(dto) {
        let updated = 0;
        let notFound = 0;
        for (const item of dto.prices) {
            const product = await database_1.prisma.products.findFirst({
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
            await database_1.prisma.products.update({
                where: { id: product.id },
                data: {
                    price: item.price_list_rate,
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
    async pushQuotationToErp(payload) {
        const erpUrl = this.config.get('ERPNEXT_URL');
        const apiKey = this.config.get('ERPNEXT_API_KEY');
        const apiSecret = this.config.get('ERPNEXT_API_SECRET');
        const defaultWarehouse = this.config.get('ERPNEXT_DEFAULT_WAREHOUSE') || 'Kho Hà Nội';
        const company = this.config.get('ERPNEXT_COMPANY') || 'CTY REMAK';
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
            const res = await fetch(`${erpUrl}/api/method/remak.remak.api.quotation.create_quotation_from_website`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `token ${apiKey}:${apiSecret}`,
                },
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(10_000),
            });
            if (!res.ok) {
                const text = await res.text();
                this.logger.error(`pushQuotationToErp: ERPNext trả lỗi ${res.status}: ${text.slice(0, 200)}`);
                return null;
            }
            const result = await res.json();
            this.logger.log(`pushQuotationToErp: OK — ${JSON.stringify(result)}`);
            return result;
        }
        catch (err) {
            this.logger.error(`pushQuotationToErp: lỗi kết nối ERPNext — ${err.message}`);
            return null;
        }
    }
};
exports.ErpService = ErpService;
exports.ErpService = ErpService = ErpService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ErpService);
//# sourceMappingURL=erp.service.js.map