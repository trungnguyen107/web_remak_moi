import { CartService, CartItemDto } from './cart.service';
export declare class CartController {
    private readonly cartService;
    constructor(cartService: CartService);
    private assertCustomer;
    getCart(req: any): Promise<CartItemDto[]>;
    addItem(req: any, body: {
        productId: number;
        quantity: number;
        unitPrice?: number;
    }): Promise<CartItemDto[]>;
    updateItem(req: any, productId: string, body: {
        quantity: number;
    }): Promise<CartItemDto[]>;
    removeItem(req: any, productId: string): Promise<CartItemDto[]>;
    clearCart(req: any): Promise<{
        message: string;
    }>;
    mergeCart(req: any, body: {
        items: CartItemDto[];
    }): Promise<CartItemDto[]>;
}
