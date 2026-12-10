import "server-only";
import { prisma } from "@/lib/prisma";
import type {
  AdminDateRange,
  AdminOverviewMetrics,
  AdminOverviewStore,
} from "@/lib/admin-overview";

export const adminOverviewStore: AdminOverviewStore = {
  async loadOverview(range: AdminDateRange): Promise<AdminOverviewMetrics> {
    const [
      customerCount,
      activeSubscriptionCount,
      pendingReviewCount,
      deliveriesDueToday,
      collectedThisMonth,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "customer" } }),
      prisma.subscription.count({
        where: { status: "ACTIVE", endDate: { gte: range.today } },
      }),
      prisma.subscription.count({
        where: {
          status: "PENDING_REVIEW",
          payments: {
            some: { provider: "manual_transfer", status: "PENDING" },
          },
        },
      }),
      prisma.delivery.count({
        where: {
          status: "SCHEDULED",
          scheduledFor: { gte: range.today, lt: range.tomorrow },
        },
      }),
      prisma.payment.aggregate({
        where: {
          status: "PAID",
          paidAt: { gte: range.monthStart, lt: range.nextMonthStart },
        },
        _sum: { amountKobo: true },
      }),
    ]);

    return {
      customerCount,
      activeSubscriptionCount,
      pendingReviewCount,
      deliveriesDueToday,
      collectedThisMonthKobo: collectedThisMonth._sum.amountKobo ?? 0,
    };
  },
};
