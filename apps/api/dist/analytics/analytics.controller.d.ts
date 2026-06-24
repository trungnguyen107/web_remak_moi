import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboard(): Promise<{
        summary: {
            totalOrders: number;
            totalRevenue: number;
            ordersThisMonth: number;
            revenueThisMonth: number;
            ordersLastMonth: number;
            revenueLastMonth: number;
            ordersGrowth: number;
            revenueGrowth: number;
            totalCustomers: number;
            newCustomersThisMonth: number;
            totalProducts: number;
            activeProducts: number;
        };
        ordersByStatus: {
            status: any;
            count: any;
        }[];
        monthlyChart: {
            label: string;
            orders: number;
            revenue: number;
        }[];
        recentOrders: {
            id: any;
            orderNumber: any;
            customerName: any;
            customerEmail: any;
            totalAmount: number;
            status: any;
            createdAt: any;
        }[];
    }>;
}
