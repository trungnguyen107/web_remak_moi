export declare class PriceItemDto {
    item_code: string;
    price_list: string;
    price_list_rate: number;
    currency: string;
    uom: string;
    valid_from?: string;
    valid_upto?: string;
    warehouse?: string;
}
export declare class PriceSyncDto {
    synced_at: string;
    price_list: string;
    warehouses: string[];
    prices: PriceItemDto[];
}
