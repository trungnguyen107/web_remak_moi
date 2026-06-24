export interface CartItemDto {
    id: string;
    name: string;
    price: number | 'Liên hệ';
    image: string;
    quantity: number;
}
export declare class CartService {
    getCart(customerId: number): Promise<CartItemDto[]>;
    ensureCart(customerId: number): Promise<{
        id: number;
        created_at: Date | null;
        customer_id: number | null;
        subtotal: import("@remak/database/dist/generated-client/runtime/library").Decimal | null;
        discount_amount: import("@remak/database/dist/generated-client/runtime/library").Decimal | null;
        session_id: string | null;
        total_items: number | null;
        total_price: import("@remak/database/dist/generated-client/runtime/library").Decimal | null;
        expires_at: Date | null;
    }>;
    upsertItem(customerId: number, productId: number, quantity: number, unitPrice: number): Promise<void>;
    updateItem(customerId: number, productId: number, quantity: number): Promise<void>;
    removeItem(customerId: number, productId: number): Promise<void>;
    clearCart(customerId: number): Promise<void>;
    mergeCart(customerId: number, items: Array<{
        id: string;
        name: string;
        price: number | string;
        image: string;
        quantity: number;
    }>): Promise<CartItemDto[]>;
}
