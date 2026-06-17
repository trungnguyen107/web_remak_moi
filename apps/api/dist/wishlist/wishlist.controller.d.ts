import { WishlistService } from './wishlist.service';
export declare class WishlistController {
    private readonly wishlistService;
    constructor(wishlistService: WishlistService);
    private customerId;
    getWishlist(req: any): Promise<any>;
    addToWishlist(productId: number, req: any): Promise<{
        success: boolean;
        id: any;
    }>;
    removeFromWishlist(productId: number, req: any): Promise<{
        success: boolean;
    }>;
    checkWishlist(productId: number, req: any): Promise<{
        inWishlist: boolean;
    }>;
}
