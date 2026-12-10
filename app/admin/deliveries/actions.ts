"use server";

import { revalidatePath } from "next/cache";
import { requireRoles } from "@/lib/auth-guard";
import { markDeliveryDelivered, AdminDeliveryError } from "@/lib/admin-operations";
import { adminDeliveryStore } from "@/lib/admin-delivery-store";

export type DeliveryActionState = {
  error?: string;
  success?: string;
};

export async function markDeliveryAsDelivered(
  _previousState: DeliveryActionState,
  formData: FormData,
): Promise<DeliveryActionState> {
  await requireRoles(["admin"]);
  const deliveryIdValue = formData.get("deliveryId");
  const deliveryId = typeof deliveryIdValue === "string" ? deliveryIdValue : "";

  try {
    const result = await markDeliveryDelivered({
      deliveryId,
      store: adminDeliveryStore,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/deliveries");
    revalidatePath("/admin/subscriptions");

    return {
      success:
        result.status === "already_delivered"
          ? "This delivery is already marked delivered."
          : "Delivery marked as delivered.",
    };
  } catch (error) {
    if (error instanceof AdminDeliveryError) {
      return { error: error.message };
    }

    throw error;
  }
}
