export declare class WishlistService {
    getWishlist(customerId: number): Promise<any>;
    addToWishlist(customerId: number, productId: number): Promise<{
        success: boolean;
        id: any;
    }>;
    removeFromWishlist(customerId: number, productId: number): Promise<{
        success: boolean;
    }>;
    isInWishlist(customerId: number, productId: number): Promise<{
        inWishlist: boolean;
    }>;
}
