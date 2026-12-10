import "server-only";
import { prisma } from "@/lib/prisma";
import type {
  DeliveryMarkResult,
  DeliveryMarkStore,
} from "@/lib/admin-operations";

export const adminDeliveryStore: DeliveryMarkStore = {
  async markDelivered(deliveryId, today): Promise<DeliveryMarkResult> {
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      select: { status: true, scheduledFor: true },
    });

    if (!delivery) return "not_found";
    if (delivery.status === "DELIVERED") return "already_delivered";
    if (delivery.status !== "SCHEDULED") return "not_scheduled";
    if (delivery.scheduledFor > today) return "not_due";

    const updated = await prisma.delivery.updateMany({
      where: {
        id: deliveryId,
        status: "SCHEDULED",
        scheduledFor: { lte: today },
      },
      data: { status: "DELIVERED" },
    });

    if (updated.count === 1) return "marked";

    const latest = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      select: { status: true },
    });

    return latest?.status === "DELIVERED"
      ? "already_delivered"
      : "not_scheduled";
  },
};
