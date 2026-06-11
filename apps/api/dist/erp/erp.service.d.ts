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
    pushQuotationToErp(payload: {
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
    }): Promise<any>;
}
