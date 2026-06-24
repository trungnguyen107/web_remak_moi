export declare class WishlistService {
    getWishlist(customerId: number): Promise<{
        id: any;
        addedAt: any;
        product: {
            id: any;
            name: any;
            slug: any;
            price: number | null;
            images: any;
            inStock: boolean;
            category: any;
        };
    }[]>;
    addToWishlist(customerId: number, productId: number): Promise<{
        success: boolean;
        id: number;
    }>;
    removeFromWishlist(customerId: number, productId: number): Promise<{
        success: boolean;
    }>;
    isInWishlist(customerId: number, productId: number): Promise<{
        inWishlist: boolean;
    }>;
}
