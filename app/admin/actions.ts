"use server";

import { revalidatePath } from "next/cache";
import { requireRoles } from "@/lib/auth-guard";
import { paymentActivationStore } from "@/lib/subscription-payment-store";
import {
  approveManualPayment,
  PaymentConfirmationError,
} from "@/lib/subscription-payment";
import { DeliveryScheduleError } from "@/lib/subscription-schedule";
import { sendSubscriptionActivatedEmail } from "@/lib/subscription-email";
import { prisma } from "@/lib/prisma";

export type AdminApprovalState = {
  error?: string;
  success?: string;
  warning?: string;
};

export async function activateManualSubscription(
  _previousState: AdminApprovalState,
  formData: FormData,
): Promise<AdminApprovalState> {
  await requireRoles(["admin"]);
  const referenceValue = formData.get("reference");
  const reference = typeof referenceValue === "string" ? referenceValue.trim() : "";
  if (!reference) {
    return { error: "Choose a pending transfer to review." };
  }

  const payment = await prisma.payment.findUnique({
    where: { reference },
    select: {
      provider: true,
      subscription: {
        select: {
          planName: true,
          user: {
            select: { name: true, email: true },
          },
        },
      },
    },
  });

  if (!payment || payment.provider !== "manual_transfer") {
    return { error: "That manual transfer is no longer available for review." };
  }

  let activation;
  try {
    activation = await approveManualPayment({
      reference,
      store: paymentActivationStore,
      paymentConfirmedAt: new Date(),
    });
  } catch (error) {
    if (
      error instanceof PaymentConfirmationError ||
      error instanceof DeliveryScheduleError
    ) {
      return { error: error.message };
    }
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/account");

  if (activation.status === "already_activated") {
    return { success: "This subscription has already been activated." };
  }

  const nextDeliveryDate = activation.schedule.deliveryDates[0];
  if (!nextDeliveryDate) {
    return {
      success: "Subscription activated.",
      warning: "No delivery date was created. Please review the schedule.",
    };
  }

  try {
    await sendSubscriptionActivatedEmail(
      {
        name: payment.subscription.user.name,
        email: payment.subscription.user.email,
        planName: payment.subscription.planName,
        nextDeliveryDate,
      },
      {
        apiKey: process.env.RESEND_API_KEY ?? "",
        from: process.env.AUTH_EMAIL_FROM ?? "",
      },
    );
    return { success: "Subscription activated and the customer was emailed." };
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "The email provider returned an unknown error.";
    return {
      success: "Subscription activated.",
      warning: `The activation email could not be sent: ${reason}`,
    };
  }
}
