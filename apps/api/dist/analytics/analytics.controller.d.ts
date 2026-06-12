import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboard(): Promise<{
        summary: {
            totalOrders: any;
            totalRevenue: number;
            ordersThisMonth: any;
            revenueThisMonth: number;
            ordersLastMonth: any;
            revenueLastMonth: number;
            ordersGrowth: number;
            revenueGrowth: number;
            totalCustomers: any;
            newCustomersThisMonth: any;
            totalProducts: any;
            activeProducts: any;
        };
        ordersByStatus: any;
        monthlyChart: {
            label: string;
            orders: number;
            revenue: number;
        }[];
        recentOrders: any;
    }>;
}
