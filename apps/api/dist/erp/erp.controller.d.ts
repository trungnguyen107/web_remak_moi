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
}
