import { Injectable } from '@nestjs/common';
import { prisma } from '@remak/database';

@Injectable()
export class AnalyticsService {
  async getDashboard() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    const [
      totalOrders, totalRevenue,
      ordersThisMonth, revenueThisMonth,
      ordersLastMonth, revenueLastMonth,
      totalCustomers, newCustomersThisMonth,
      totalProducts, activeProducts,
      ordersByStatus, recentOrders,
    ] = await Promise.all([
      prisma.orders.count(),
      prisma.orders.aggregate({ _sum: { total_amount: true } }),

      prisma.orders.count({ where: { created_at: { gte: startOfMonth } } }),
      prisma.orders.aggregate({
        where: { created_at: { gte: startOfMonth } },
        _sum: { total_amount: true },
      }),

      prisma.orders.count({ where: { created_at: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
      prisma.orders.aggregate({
        where: { created_at: { gte: startOfLastMonth, lte: endOfLastMonth } },
        _sum: { total_amount: true },
      }),

      prisma.customers.count(),
      prisma.customers.count({ where: { created_at: { gte: startOfMonth } } }),

      prisma.products.count(),
      prisma.products.count({ where: { is_active: true } }),

      prisma.orders.groupBy({ by: ['status'], _count: { id: true } }),

      prisma.orders.findMany({
        orderBy: { created_at: 'desc' },
        take: 8,
        select: {
          id: true, order_number: true, customer_name: true,
          customer_email: true, total_amount: true, status: true, created_at: true,
        },
      }),
    ]);

    // Last 6 months orders by month
    const months: { label: string; orders: number; revenue: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const [cnt, rev] = await Promise.all([
        prisma.orders.count({ where: { created_at: { gte: d, lte: end } } }),
        prisma.orders.aggregate({ where: { created_at: { gte: d, lte: end } }, _sum: { total_amount: true } }),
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
      ordersByStatus: ordersByStatus.map((s: any) => ({ status: s.status, count: s._count.id })),
      monthlyChart: months,
      recentOrders: recentOrders.map((o: any) => ({
        id: o.id, orderNumber: o.order_number,
        customerName: o.customer_name, customerEmail: o.customer_email,
        totalAmount: Number(o.total_amount ?? 0),
        status: o.status, createdAt: o.created_at,
      })),
    };
  }
}
