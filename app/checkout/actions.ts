"use server";

import { getCurrentSession } from "@/lib/auth-guard";
import { getManualPaymentConfig } from "@/lib/manual-payment-config";
import { createManualSubscriptionRequest, ManualSubscriptionRequestError } from "@/lib/manual-subscription";
import { manualSubscriptionStore } from "@/lib/manual-subscription-store";
import { SubscriptionCheckoutError } from "@/lib/subscription-checkout";
import { sendSubscriptionRequestReceivedEmail } from "@/lib/subscription-email";

export type CheckoutActionState = {
  error?: string;
  warning?: string;
  whatsappUrl?: string;
  reference?: string;
};

function readFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function submitManualPayment(
  _previousState: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  const session = await getCurrentSession();
  if (!session) {
    return { error: "Please sign in again before continuing." };
  }

  const paymentConfig = getManualPaymentConfig();
  if (!paymentConfig) {
    return {
      error: "Bank transfer is not configured yet. Please contact us for help.",
    };
  }

  const addressId = readFormString(formData, "addressId");
  if (!addressId) {
    return { error: "Choose a delivery address before continuing." };
  }

  try {
    const request = await createManualSubscriptionRequest({
      userId: session.user.id,
      userName: session.user.name,
      userEmail: session.user.email,
      userPhone: session.user.phone,
      addressId,
      checkoutInput: {
        planId: readFormString(formData, "planId"),
        duration: readFormString(formData, "duration"),
        deliveryWeekdays: formData
          .getAll("deliveryWeekdays")
          .map((value) => Number(value)),
        firstDeliveryDate: readFormString(formData, "firstDeliveryDate"),
      },
      whatsappNumber: paymentConfig.whatsappNumber,
      store: manualSubscriptionStore,
    });

    let warning: string | undefined;
    try {
      await sendSubscriptionRequestReceivedEmail(
        {
          name: session.user.name,
          email: session.user.email,
          planName: request.planName,
          reference: request.reference,
        },
        {
          apiKey: process.env.RESEND_API_KEY ?? "",
          from: process.env.AUTH_EMAIL_FROM ?? "",
        },
      );
    } catch (error) {
      console.error("[checkout] Subscription request confirmation email failed.", error);
      warning =
        "Your request was saved, but we couldn’t send the confirmation email. Please use WhatsApp to contact us while we review your payment.";
    }

    return {
      whatsappUrl: request.whatsappUrl,
      reference: request.reference,
      warning,
    };
  } catch (error) {
    if (
      error instanceof SubscriptionCheckoutError ||
      error instanceof ManualSubscriptionRequestError
    ) {
      return { error: error.message };
    }

    throw error;
  }
}
