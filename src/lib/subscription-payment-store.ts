import "server-only";
import { prisma } from "@/lib/prisma";
import type {
  PaymentActivationInput,
  PaymentActivationStore,
} from "@/lib/subscription-payment";

function toDateKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

export const paymentActivationStore: PaymentActivationStore = {
  async findByReference(reference) {
    const payment = await prisma.payment.findUnique({
      where: { reference },
      include: { subscription: true },
    });

    if (!payment) {
      return null;
    }

    return {
      id: payment.id,
      reference: payment.reference,
      provider: payment.provider,
      amountKobo: payment.amountKobo,
      currency: payment.currency,
      status: payment.status,
      gatewayTransactionId: payment.gatewayTransactionId,
      subscription: {
        id: payment.subscription.id,
        status: payment.subscription.status,
        duration: payment.subscription.duration,
        totalQuantity: payment.subscription.totalQuantity,
        deliveryWeekdays: payment.subscription.deliveryWeekdays,
        requestedFirstDeliveryDate: toDateKey(
          payment.subscription.requestedFirstDeliveryDate,
        ),
      },
    };
  },

  async activate(input: PaymentActivationInput) {
    return prisma.$transaction(async (transaction) => {
      const paymentUpdate = await transaction.payment.updateMany({
        where: {
          id: input.paymentId,
          status: "PENDING",
        },
        data: {
          status: "PAID",
          gatewayTransactionId: input.transactionId,
          paidAt: input.paidAt,
        },
      });

      if (paymentUpdate.count === 0) {
        const payment = await transaction.payment.findUnique({
          where: { id: input.paymentId },
          include: { subscription: true },
        });

        if (payment?.status === "PAID" && payment.subscription.status === "ACTIVE") {
          return "already_activated";
        }

        throw new Error("Payment state changed before activation completed.");
      }

      const subscriptionUpdate = await transaction.subscription.updateMany({
        where: {
          id: input.subscriptionId,
          status: input.pendingSubscriptionStatus,
        },
        data: {
          status: "ACTIVE",
          startDate: new Date(`${input.schedule.startDate}T00:00:00.000Z`),
          endDate: new Date(`${input.schedule.endDate}T00:00:00.000Z`),
        },
      });

      if (subscriptionUpdate.count !== 1) {
        throw new Error("Subscription state changed before payment activation completed.");
      }

      await transaction.delivery.createMany({
        data: input.schedule.deliveryDates.map((scheduledFor) => ({
          subscriptionId: input.subscriptionId,
          scheduledFor: new Date(`${scheduledFor}T00:00:00.000Z`),
        })),
      });

      return "activated";
    });
  },
};
