import { ErpService } from '../erp/erp.service';
export declare class CheckoutDto {
    fullName: string;
    phone: string;
    email: string;
    address: string;
    note?: string;
    paymentMethod: string;
    discountCode?: string;
    items: Array<{
        id: number;
        name: string;
        quantity: number;
        price: number;
    }>;
}
export declare class OrdersService {
    private readonly erpService;
    private readonly logger;
    constructor(erpService: ErpService);
    checkout(dto: CheckoutDto, userId?: number): Promise<{
        success: boolean;
        orderNumber: any;
        orderId: any;
        paymentMethod: string;
        message: string;
    }>;
    private postCheckout;
    getOrders(): Promise<any>;
    getOrdersByEmail(email: string): Promise<any>;
    getOrderById(id: number): Promise<any>;
    updateOrderStatus(id: number, status: string): Promise<any>;
    updateOrderDetails(id: number, dto: {
        shipping_address?: string;
        notes?: string;
        customer_name?: string;
        customer_phone?: string;
        customer_email?: string;
    }): Promise<any>;
    deleteOrder(id: number): Promise<any>;
    cancelByCustomer(orderId: number, customerEmail: string): Promise<any>;
}
