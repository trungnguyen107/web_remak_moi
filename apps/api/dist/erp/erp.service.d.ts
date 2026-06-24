import { ConfigService } from '@nestjs/config';
import { PriceSyncDto } from './dto/price-sync.dto';
export declare class ErpService {
    private readonly config;
    private readonly logger;
    constructor(config: ConfigService);
    syncPrices(dto: PriceSyncDto): Promise<{
        success: boolean;
        synced_at: string;
        result: {
            updated: number;
            notFound: number;
            total: number;
        };
    }>;
    previewStockMatch(items: {
        item_code: string;
        item_name: string;
        balance_qty: number;
    }[]): Promise<{
        total: number;
        matched: number;
        unmatched: number;
        items: {
            item_code: string;
            item_name: string;
            balance_qty: number;
            product_id: number | null;
            variant_id?: number | null;
            product_name: string | null;
            product_sku: string | null;
            current_erp_code: string | null;
            current_stock: number | null;
            match_type: "erp_code" | "sku" | "none";
        }[];
    }>;
    applyStockCodes(mappings: {
        item_code: string;
        product_id: number;
        variant_id?: number | null;
        balance_qty: number;
    }[]): Promise<{
        success: boolean;
        updated: number;
    }>;
    pushQuotationToErp(payload: {
        customer_name: string;
        phone: string;
        email?: string;
        company_name?: string;
        tax_number?: string;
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
        payment_method?: string;
        total_amount?: number;
    }): Promise<any>;
    private normalizeTokens;
    private jaccardSimilarity;
    private fetchAllErpItems;
    autoMatchItems(): Promise<{
        product_id: number;
        variant_id?: number | null;
        name: string;
        sku: string;
        type: "product" | "variant";
        current_erp_code: string | null;
        suggestions: Array<{
            item_code: string;
            item_name: string;
            score: number;
        }>;
    }[]>;
    applyAutoMatch(mappings: {
        product_id: number;
        variant_id?: number | null;
        item_code: string;
    }[]): Promise<{
        success: boolean;
        updated: number;
    }>;
    fetchItemPrice(sku: string): Promise<{
        found: boolean;
        data?: {
            item_code: string;
            name: string;
            price: number | null;
            description?: string;
        };
        message?: string;
    }>;
}
