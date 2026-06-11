import { OrdersService } from './orders.service';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
export declare class OrdersController {
    private readonly ordersService;
    private readonly jwtService;
    constructor(ordersService: OrdersService, jwtService: JwtService);
    checkout(body: any, req: Request): Promise<{
        success: boolean;
        orderNumber: any;
        orderId: any;
        paymentMethod: string;
        message: string;
    }>;
    getOrders(req: Request): Promise<any>;
    getOrdersByEmail(email: string, req: Request): Promise<any>;
    getOrderById(id: string, req: Request): Promise<any>;
    updateOrderStatus(id: string, body: {
        status: string;
    }, req: Request): Promise<any>;
    updateOrderDetails(id: string, body: any, req: Request): Promise<any>;
    deleteOrder(id: string, req: Request): Promise<any>;
    cancelByCustomer(id: string, req: Request): Promise<any>;
}
