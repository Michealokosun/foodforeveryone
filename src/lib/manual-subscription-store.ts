import "server-only";
import { prisma } from "@/lib/prisma";
import type { ManualSubscriptionStore } from "@/lib/manual-subscription";

export const manualSubscriptionStore: ManualSubscriptionStore = {
  async createPending({ checkout, addressId, reference }) {
    return prisma.$transaction(async (transaction) => {
      const address = await transaction.deliveryAddress.findFirst({
        where: { id: addressId, userId: checkout.userId },
      });

      if (!address) {
        return null;
      }

      const requestedFirstDeliveryDate = new Date(
        `${checkout.firstDeliveryDate}T00:00:00.000Z`,
      );
      const subscription = await transaction.subscription.create({
        data: {
          userId: checkout.userId,
          planId: checkout.planId,
          planName: checkout.planName,
          duration: checkout.duration,
          status: "PENDING_REVIEW",
          weeklyQuantity: checkout.weeklyQuantity,
          totalQuantity: checkout.totalQuantity,
          amountKobo: checkout.amountKobo,
          deliveryWeekdays: checkout.deliveryWeekdays,
          requestedFirstDeliveryDate,
          deliveryAddressLine1: address.addressLine1,
          deliveryAddressLine2: address.addressLine2,
          deliveryCity: address.city,
          deliveryState: address.state,
          deliveryPostalCode: address.postalCode,
          deliveryLandmark: address.landmark,
        },
      });

      await transaction.payment.create({
        data: {
          subscriptionId: subscription.id,
          reference,
          provider: "manual_transfer",
          amountKobo: checkout.amountKobo,
          status: "PENDING",
        },
      });

      return {
        subscriptionId: subscription.id,
        reference,
        address: {
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          city: address.city,
          state: address.state,
          landmark: address.landmark,
        },
      };
    });
  },
};
