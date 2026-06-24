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
            const variant = await database_1.prisma.product_variants.findFirst({
                where: {
                    OR: [
                        { erp_item_code: item.item_code },
                        { sku: item.item_code },
                    ],
                },
                select: { id: true },
            });
            if (variant) {
                await database_1.prisma.product_variants.update({
                    where: { id: variant.id },
                    data: {
                        price: item.price_list_rate,
                        erp_item_code: item.item_code,
                    },
                });
                updated++;
                continue;
            }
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
                this.logger.warn(`syncPrices: item_code "${item.item_code}" không tìm thấy sản phẩm/biến thể`);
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
    async previewStockMatch(items) {
        const itemMap = new Map();
        for (const item of items) {
            itemMap.set(item.item_code, { item_name: item.item_name, balance_qty: item.balance_qty });
        }
        const results = [];
        for (const [item_code, data] of itemMap) {
            const variant = await database_1.prisma.product_variants.findFirst({
                where: { OR: [{ erp_item_code: item_code }, { sku: item_code }] },
                select: { id: true, name: true, sku: true, erp_item_code: true, stock_quantity: true, product_id: true, products: { select: { name: true } } }
            });
            if (variant) {
                results.push({
                    item_code,
                    item_name: data.item_name,
                    balance_qty: data.balance_qty,
                    product_id: variant.product_id,
                    variant_id: variant.id,
                    product_name: `${variant.products.name} (${variant.name || ''})`,
                    product_sku: variant.sku ?? '',
                    current_erp_code: variant.erp_item_code ?? null,
                    current_stock: variant.stock_quantity ?? null,
                    match_type: variant.erp_item_code === item_code ? 'erp_code' : 'sku',
                });
                continue;
            }
            const product = await database_1.prisma.products.findFirst({
                where: { OR: [{ erp_item_code: item_code }, { sku: item_code }] },
                select: { id: true, name: true, sku: true, erp_item_code: true, stock_quantity: true },
            });
            const match_type = product?.erp_item_code === item_code
                ? 'erp_code'
                : product?.sku === item_code
                    ? 'sku'
                    : 'none';
            results.push({
                item_code,
                item_name: data.item_name,
                balance_qty: data.balance_qty,
                product_id: product?.id ?? null,
                variant_id: null,
                product_name: product?.name ?? null,
                product_sku: product?.sku ?? null,
                current_erp_code: product?.erp_item_code ?? null,
                current_stock: product?.stock_quantity ?? null,
                match_type,
            });
        }
        const matched = results.filter(r => r.product_id !== null);
        const unmatched = results.filter(r => r.product_id === null);
        return {
            total: results.length,
            matched: matched.length,
            unmatched: unmatched.length,
            items: results,
        };
    }
    async applyStockCodes(mappings) {
        let updated = 0;
        for (const m of mappings) {
            if (m.variant_id) {
                await database_1.prisma.product_variants.update({
                    where: { id: m.variant_id },
                    data: {
                        erp_item_code: m.item_code,
                        stock_quantity: Math.round(m.balance_qty),
                    },
                });
            }
            else {
                await database_1.prisma.products.update({
                    where: { id: m.product_id },
                    data: {
                        erp_item_code: m.item_code,
                        stock_quantity: Math.round(m.balance_qty),
                        updated_at: new Date(),
                    },
                });
            }
            updated++;
        }
        this.logger.log(`applyStockCodes: cập nhật ${updated} sản phẩm/biến thể`);
        return { success: true, updated };
    }
    async pushQuotationToErp(payload) {
        let erpUrl = this.config.get('ERPNEXT_URL') || this.config.get('ERPNEXT_BASE_URL');
        const apiKey = this.config.get('ERPNEXT_API_KEY');
        const apiSecret = this.config.get('ERPNEXT_API_SECRET');
        const defaultWarehouse = this.config.get('ERPNEXT_DEFAULT_WAREHOUSE') || 'Kho Hà Nội';
        const company = this.config.get('ERPNEXT_COMPANY') || 'CTY REMAK';
        if (erpUrl && erpUrl.endsWith('/')) {
            erpUrl = erpUrl.slice(0, -1);
        }
        if (!erpUrl || !apiKey || !apiSecret) {
            this.logger.warn('pushQuotationToErp: ERPNEXT_URL/API_KEY/API_SECRET chưa cấu hình — bỏ qua push');
            return null;
        }
        const address = payload.delivery_address || '';
        const parts = address.split(',').map(p => p.trim()).filter(Boolean);
        let line1 = address;
        let line2 = '';
        let ward = '';
        let district = '';
        let city = '';
        if (parts.length >= 4) {
            line1 = parts[0];
            ward = parts[1];
            district = parts[2];
            city = parts[parts.length - 1];
            if (parts.length > 4) {
                line2 = parts.slice(1, parts.length - 3).join(', ');
                ward = parts[parts.length - 3];
                district = parts[parts.length - 2];
            }
        }
        else if (parts.length === 3) {
            line1 = parts[0];
            district = parts[1];
            city = parts[2];
        }
        else if (parts.length === 2) {
            line1 = parts[0];
            city = parts[1];
        }
        let valid_till = payload.transaction_date;
        try {
            const txDate = new Date(payload.transaction_date);
            const validTillDate = new Date(txDate.getTime() + 7 * 24 * 60 * 60 * 1000);
            valid_till = validTillDate.toISOString().split('T')[0];
        }
        catch { }
        const paymentMethod = (payload.payment_method || 'cod').toLowerCase();
        const custom_mode_of_payment = paymentMethod === 'cod' ? 'Tiền mặt' : 'Chuyển khoản';
        const custom_is_cod = paymentMethod === 'cod' ? 1 : 0;
        const custom_cod_amount = paymentMethod === 'cod' ? (payload.total_amount || 0) : 0;
        const body = {
            phone: payload.phone,
            customer_name: payload.customer_name,
            ...(payload.email && { email: payload.email }),
            ...(payload.company_name && { customer_company: payload.company_name }),
            ...(payload.tax_number && { tax_id: payload.tax_number }),
            items: payload.items.map((i) => ({
                item_code: i.item_code,
                qty: i.qty,
                uom: i.uom || 'Cái',
                rate: i.rate,
                warehouse: i.warehouse || defaultWarehouse,
                discount_percentage: i.discount_percentage ?? 0,
            })),
            delivery_address_line1: line1,
            delivery_address_line2: line2,
            delivery_ward: ward,
            delivery_district: district,
            delivery_city: city,
            delivery_country: 'Vietnam',
            custom_delivery_contact_name: payload.customer_name,
            custom_delivery_contact_phone: payload.phone,
            custom_delivery_remark: payload.note || 'Gọi trước khi giao',
            custom_shipping_type: 'Giao hàng tận nơi',
            transaction_date: payload.transaction_date,
            valid_till: valid_till,
            selling_price_list: 'Giá bán lẻ',
            taxes_and_charges: 'VAT 10% - COM',
            company,
            custom_mode_of_payment,
            custom_is_cod,
            custom_cod_amount,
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
    normalizeTokens(text) {
        if (!text)
            return [];
        let cleaned = text.toLowerCase()
            .replace(/remak[®™]?/g, '')
            .replace(/\bvn\b/g, '')
            .replace(/\([^)]*\)/g, ' ')
            .replace(/-t(\d+)/gi, ' t$1')
            .replace(/\bt-(\d+)/gi, 't$1')
            .replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        const words = cleaned.split(' ').filter(Boolean);
        const stopwords = new Set(['va', 'trong', 'loai', 'day', 'cua', 'cho', 'cuon', 'ong', 'ban', 'mat', 'bac', 'kg', 'x', 'm3', 'm2']);
        return words.filter(w => w.length > 1 && !stopwords.has(w));
    }
    jaccardSimilarity(tokens1, tokens2) {
        if (tokens1.length === 0 || tokens2.length === 0)
            return 0;
        const s1 = new Set(tokens1);
        const s2 = new Set(tokens2);
        let intersectionSize = 0;
        for (const item of s1) {
            if (s2.has(item)) {
                intersectionSize++;
            }
        }
        const unionSize = s1.size + s2.size - intersectionSize;
        return unionSize === 0 ? 0 : intersectionSize / unionSize;
    }
    async fetchAllErpItems() {
        let erpUrl = this.config.get('ERPNEXT_URL') || this.config.get('ERPNEXT_BASE_URL');
        const apiKey = this.config.get('ERPNEXT_API_KEY');
        const apiSecret = this.config.get('ERPNEXT_API_SECRET');
        if (erpUrl && erpUrl.endsWith('/')) {
            erpUrl = erpUrl.slice(0, -1);
        }
        if (!erpUrl || !apiKey || !apiSecret) {
            this.logger.warn('fetchAllErpItems: ERP credentials not configured');
            return [];
        }
        const itemsList = [];
        let start = 0;
        const limit = 500;
        let hasMore = true;
        while (hasMore) {
            try {
                const fieldsJson = JSON.stringify(['item_code', 'item_name']);
                const url = `${erpUrl}/api/resource/Item?fields=${encodeURIComponent(fieldsJson)}&limit_page_length=${limit}&limit_start=${start}`;
                const res = await fetch(url, {
                    method: 'GET',
                    headers: {
                        Authorization: `token ${apiKey}:${apiSecret}`,
                        'Accept': 'application/json',
                    },
                    signal: AbortSignal.timeout(15_000),
                });
                if (!res.ok) {
                    const text = await res.text();
                    this.logger.error(`fetchAllErpItems: ERPNext returns ${res.status}: ${text.slice(0, 200)}`);
                    break;
                }
                const json = await res.json();
                const data = json.data || [];
                itemsList.push(...data);
                if (data.length < limit) {
                    hasMore = false;
                }
                else {
                    start += limit;
                }
            }
            catch (err) {
                this.logger.error(`fetchAllErpItems: Error fetching from ERPNext - ${err.message}`);
                break;
            }
        }
        return itemsList;
    }
    async autoMatchItems() {
        const erpItems = await this.fetchAllErpItems();
        if (erpItems.length === 0) {
            return [];
        }
        const erpWithTokens = erpItems.map(item => ({
            item_code: item.item_code,
            item_name: item.item_name,
            tokens: this.normalizeTokens(item.item_name),
        }));
        const products = await database_1.prisma.products.findMany({
            include: {
                product_variants: {
                    where: { is_active: true }
                }
            }
        });
        const suggestions = [];
        for (const p of products) {
            if (p.product_variants.length > 0) {
                for (const v of p.product_variants) {
                    if (!v.erp_item_code) {
                        let variantAttrVals = [];
                        if (v.variant_attributes) {
                            try {
                                const attrs = typeof v.variant_attributes === 'string'
                                    ? JSON.parse(v.variant_attributes)
                                    : v.variant_attributes;
                                variantAttrVals = Object.values(attrs).map(val => String(val));
                            }
                            catch { }
                        }
                        const combinedText = `${p.name} ${v.name || ''} ${variantAttrVals.join(' ')}`;
                        const webTokens = this.normalizeTokens(combinedText);
                        const matches = erpWithTokens.map(erp => {
                            const score = this.jaccardSimilarity(webTokens, erp.tokens);
                            return { item_code: erp.item_code, item_name: erp.item_name, score };
                        })
                            .filter(m => m.score > 0)
                            .sort((a, b) => b.score - a.score)
                            .slice(0, 5);
                        suggestions.push({
                            product_id: p.id,
                            variant_id: v.id,
                            name: `${p.name} (${v.name || ''})`,
                            sku: v.sku ?? p.sku,
                            type: 'variant',
                            current_erp_code: v.erp_item_code ?? null,
                            suggestions: matches,
                        });
                    }
                }
            }
            else {
                if (!p.erp_item_code) {
                    const webTokens = this.normalizeTokens(p.name);
                    const matches = erpWithTokens.map(erp => {
                        const score = this.jaccardSimilarity(webTokens, erp.tokens);
                        return { item_code: erp.item_code, item_name: erp.item_name, score };
                    })
                        .filter(m => m.score > 0)
                        .sort((a, b) => b.score - a.score)
                        .slice(0, 5);
                    suggestions.push({
                        product_id: p.id,
                        variant_id: null,
                        name: p.name,
                        sku: p.sku,
                        type: 'product',
                        current_erp_code: p.erp_item_code ?? null,
                        suggestions: matches,
                    });
                }
            }
        }
        return suggestions;
    }
    async applyAutoMatch(mappings) {
        let updated = 0;
        for (const m of mappings) {
            if (m.variant_id) {
                await database_1.prisma.product_variants.update({
                    where: { id: m.variant_id },
                    data: { erp_item_code: m.item_code },
                });
            }
            else {
                await database_1.prisma.products.update({
                    where: { id: m.product_id },
                    data: { erp_item_code: m.item_code },
                });
            }
            updated++;
        }
        return { success: true, updated };
    }
    async fetchItemPrice(sku) {
        const product = await database_1.prisma.products.findFirst({
            where: { sku },
            select: { erp_item_code: true },
        });
        const erpItemCode = product?.erp_item_code?.trim() || sku.trim();
        let erpUrl = this.config.get('ERPNEXT_URL') || this.config.get('ERPNEXT_BASE_URL');
        const apiKey = this.config.get('ERPNEXT_API_KEY');
        const apiSecret = this.config.get('ERPNEXT_API_SECRET');
        if (erpUrl?.endsWith('/'))
            erpUrl = erpUrl.slice(0, -1);
        if (!erpUrl || !apiKey || !apiSecret) {
            return { found: false, message: 'ERP chưa được cấu hình (thiếu ERPNEXT_URL/API_KEY/API_SECRET)' };
        }
        const headers = {
            'Content-Type': 'application/json',
            Authorization: `token ${apiKey}:${apiSecret}`,
        };
        try {
            const itemRes = await fetch(`${erpUrl}/api/resource/Item/${encodeURIComponent(erpItemCode)}?fields=${encodeURIComponent('["item_name","description","standard_rate"]')}`, { headers, signal: AbortSignal.timeout(10_000) });
            if (!itemRes.ok) {
                const hint = product?.erp_item_code
                    ? `Mã ERP "${erpItemCode}" không tìm thấy trong ERPNext.`
                    : `Sản phẩm chưa được liên kết với ERPNext. Vui lòng chạy Auto-match trước.`;
                return { found: false, message: hint };
            }
            const itemData = (await itemRes.json()).data;
            let price = itemData.standard_rate ?? null;
            try {
                const filters = JSON.stringify([['item_code', '=', erpItemCode], ['price_list', '=', 'Giá bán lẻ']]);
                const priceRes = await fetch(`${erpUrl}/api/resource/Item Price?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent('["price_list_rate"]')}&limit=1`, { headers, signal: AbortSignal.timeout(10_000) });
                if (priceRes.ok) {
                    const priceJson = await priceRes.json();
                    if (priceJson.data?.length > 0 && priceJson.data[0].price_list_rate) {
                        price = priceJson.data[0].price_list_rate;
                    }
                }
            }
            catch { }
            return {
                found: true,
                data: {
                    item_code: erpItemCode,
                    name: itemData.item_name,
                    price,
                    description: itemData.description || '',
                },
            };
        }
        catch (err) {
            this.logger.error(`fetchItemPrice(${sku}): ${err.message}`);
            return { found: false, message: 'Lỗi kết nối ERPNext: ' + err.message };
        }
    }
};
exports.ErpService = ErpService;
exports.ErpService = ErpService = ErpService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ErpService);
//# sourceMappingURL=erp.service.js.map