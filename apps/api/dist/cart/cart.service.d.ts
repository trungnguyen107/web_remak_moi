export interface CartItemDto {
    id: string;
    name: string;
    price: number | 'Liên hệ';
    image: string;
    quantity: number;
}
export declare class CartService {
    getCart(customerId: number): Promise<CartItemDto[]>;
    ensureCart(customerId: number): Promise<any>;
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
