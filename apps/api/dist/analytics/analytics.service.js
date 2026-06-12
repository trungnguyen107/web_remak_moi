"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@remak/database");
let AnalyticsService = class AnalyticsService {
    async getDashboard() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
        const [totalOrders, totalRevenue, ordersThisMonth, revenueThisMonth, ordersLastMonth, revenueLastMonth, totalCustomers, newCustomersThisMonth, totalProducts, activeProducts, ordersByStatus, recentOrders,] = await Promise.all([
            database_1.prisma.orders.count(),
            database_1.prisma.orders.aggregate({ _sum: { total_amount: true } }),
            database_1.prisma.orders.count({ where: { created_at: { gte: startOfMonth } } }),
            database_1.prisma.orders.aggregate({
                where: { created_at: { gte: startOfMonth } },
                _sum: { total_amount: true },
            }),
            database_1.prisma.orders.count({ where: { created_at: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
            database_1.prisma.orders.aggregate({
                where: { created_at: { gte: startOfLastMonth, lte: endOfLastMonth } },
                _sum: { total_amount: true },
            }),
            database_1.prisma.customers.count(),
            database_1.prisma.customers.count({ where: { created_at: { gte: startOfMonth } } }),
            database_1.prisma.products.count(),
            database_1.prisma.products.count({ where: { is_active: true } }),
            database_1.prisma.orders.groupBy({ by: ['status'], _count: { id: true } }),
            database_1.prisma.orders.findMany({
                orderBy: { created_at: 'desc' },
                take: 8,
                select: {
                    id: true, order_number: true, customer_name: true,
                    customer_email: true, total_amount: true, status: true, created_at: true,
                },
            }),
        ]);
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
            const [cnt, rev] = await Promise.all([
                database_1.prisma.orders.count({ where: { created_at: { gte: d, lte: end } } }),
                database_1.prisma.orders.aggregate({ where: { created_at: { gte: d, lte: end } }, _sum: { total_amount: true } }),
            ]);
            months.push({
                label: `${d.getMonth() + 1}/${d.getFullYear()}`,
                orders: cnt,
                revenue: Number(rev._sum.total_amount ?? 0),
            });
        }
        const revThis = Number(revenueThisMonth._sum.total_amount ?? 0);
        const revLast = Number(revenueLastMonth._sum.total_amount ?? 0);
        const ordGrowth = ordersLastMonth > 0
            ? Math.round(((ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100)
            : 0;
        const revGrowth = revLast > 0
            ? Math.round(((revThis - revLast) / revLast) * 100)
            : 0;
        return {
            summary: {
                totalOrders, totalRevenue: Number(totalRevenue._sum.total_amount ?? 0),
                ordersThisMonth, revenueThisMonth: revThis,
                ordersLastMonth, revenueLastMonth: revLast,
                ordersGrowth: ordGrowth, revenueGrowth: revGrowth,
                totalCustomers, newCustomersThisMonth,
                totalProducts, activeProducts,
            },
            ordersByStatus: ordersByStatus.map((s) => ({ status: s.status, count: s._count.id })),
            monthlyChart: months,
            recentOrders: recentOrders.map((o) => ({
                id: o.id, orderNumber: o.order_number,
                customerName: o.customer_name, customerEmail: o.customer_email,
                totalAmount: Number(o.total_amount ?? 0),
                status: o.status, createdAt: o.created_at,
            })),
        };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)()
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map