export declare class ContactDto {
    name: string;
    email: string;
    phone?: string;
    subject?: string;
    message: string;
}
export declare class QuotationItemDto {
    productId?: number;
    productName: string;
    quantity: number;
    unit?: string;
    note?: string;
}
export declare class QuotationDto {
    name: string;
    email: string;
    phone?: string;
    items: QuotationItemDto[];
    projectNote?: string;
}
