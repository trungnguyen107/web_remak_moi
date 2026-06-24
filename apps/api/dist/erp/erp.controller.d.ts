import { ConfigService } from '@nestjs/config';
import { ErpService } from './erp.service';
import { PriceSyncDto } from './dto/price-sync.dto';
export declare class ErpController {
    private readonly erpService;
    private readonly config;
    constructor(erpService: ErpService, config: ConfigService);
    syncPrices(key: string, body: PriceSyncDto): Promise<{
        success: boolean;
        synced_at: string;
        result: {
            updated: number;
            notFound: number;
            total: number;
        };
    }>;
    previewMatch(body: {
        items: {
            item_code: string;
            item_name: string;
            balance_qty: number;
        }[];
    }): Promise<{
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
    applyCodes(body: {
        mappings: {
            item_code: string;
            product_id: number;
            variant_id?: number | null;
            balance_qty: number;
        }[];
    }): Promise<{
        success: boolean;
        updated: number;
    }>;
    autoMatch(): Promise<{
        product_id: number;
        variant_id?: number | null;
        name: string;
        sku: string;
        type: "product" | "variant";
        current_erp_code: string | null;
        suggestions: {
            item_code: string;
            item_name: string;
            score: number;
        }[];
    }[]>;
    applyAutoMatch(body: {
        mappings: {
            product_id: number;
            variant_id?: number | null;
            item_code: string;
        }[];
    }): Promise<{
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
