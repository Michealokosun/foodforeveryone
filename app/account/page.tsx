import type { Metadata } from "next";
import { SubscriptionDashboard } from "@/components/subscription-dashboard";
import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Your account",
  description: "View your Food For Everyone subscription and next Moi Moi delivery.",
};

export const instant = false;

export default async function AccountPage() {
  const session = await requireUser();
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const dateValues = Object.fromEntries(
    dateParts.map(({ type, value }) => [type, value]),
  );
  const today = new Date(
    `${dateValues.year}-${dateValues.month}-${dateValues.day}T00:00:00.000Z`,
  );
  const [activeSubscription, pendingReviewSubscription] = await Promise.all([
    prisma.subscription.findFirst({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
        endDate: { gte: today },
      },
      include: {
        deliveries: {
          where: { status: "SCHEDULED", scheduledFor: { gte: today } },
          orderBy: { scheduledFor: "asc" },
          take: 1,
        },
      },
      orderBy: [{ startDate: "desc" }, { createdAt: "desc" }],
    }),
    prisma.subscription.findFirst({
      where: {
        userId: session.user.id,
        status: "PENDING_REVIEW",
        payments: {
          some: { provider: "manual_transfer", status: "PENDING" },
        },
      },
      include: {
        payments: {
          where: { provider: "manual_transfer", status: "PENDING" },
          select: { reference: true },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const subscription = activeSubscription ?? pendingReviewSubscription;
  const isActive = activeSubscription !== null;

  return (
    <SubscriptionDashboard
      name={session.user.name}
      role={session.user.role}
      subscription={subscription ? {
        id: subscription.id,
        status: isActive ? "ACTIVE" : "PENDING_REVIEW",
        planName: subscription.planName,
        duration: subscription.duration,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        amountKobo: subscription.amountKobo,
        totalQuantity: subscription.totalQuantity,
        deliveredCount: isActive ? await prisma.delivery.count({
          where: {
            subscriptionId: subscription.id,
            status: "DELIVERED",
          },
        }) : 0,
        nextDelivery: activeSubscription?.deliveries[0]?.scheduledFor ?? null,
        paymentReference: pendingReviewSubscription?.payments[0]?.reference ?? null,
        deliveryAddressLine1: subscription.deliveryAddressLine1,
        deliveryCity: subscription.deliveryCity,
        deliveryState: subscription.deliveryState,
      } : null}
    />
  );
}
