import { WishlistService } from './wishlist.service';
export declare class WishlistController {
    private readonly wishlistService;
    constructor(wishlistService: WishlistService);
    private customerId;
    getWishlist(req: any): Promise<{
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
    addToWishlist(productId: number, req: any): Promise<{
        success: boolean;
        id: number;
    }>;
    removeFromWishlist(productId: number, req: any): Promise<{
        success: boolean;
    }>;
    checkWishlist(productId: number, req: any): Promise<{
        inWishlist: boolean;
    }>;
}
