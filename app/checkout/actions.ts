"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-guard";
import { createPaystackGateway, PaystackError } from "@/lib/paystack";
import { prisma } from "@/lib/prisma";
import {
  prepareSubscriptionCheckout,
  SubscriptionCheckoutError,
} from "@/lib/subscription-checkout";

export type CheckoutActionState = {
  error?: string;
};

function readFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function beginCheckout(
  _previousState: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  const session = await getCurrentSession();
  if (!session) {
    return { error: "Please sign in again before continuing to payment." };
  }

  let checkout;
  try {
    checkout = prepareSubscriptionCheckout(
      {
        planId: readFormString(formData, "planId"),
        duration: readFormString(formData, "duration"),
        deliveryWeekdays: formData
          .getAll("deliveryWeekdays")
          .map((value) => Number(value)),
        firstDeliveryDate: readFormString(formData, "firstDeliveryDate"),
      },
      session.user.id,
    );
  } catch (error) {
    if (error instanceof SubscriptionCheckoutError) {
      return { error: error.message };
    }
    throw error;
  }

  const addressId = readFormString(formData, "addressId");
  if (!addressId) {
    return { error: "Choose a delivery address before continuing." };
  }

  const address = await prisma.deliveryAddress.findFirst({
    where: { id: addressId, userId: session.user.id },
  });
  if (!address) {
    return { error: "That delivery address is no longer available." };
  }

  const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
  let gateway;
  try {
    gateway = createPaystackGateway(secret);
  } catch (error) {
    if (error instanceof PaystackError) {
      return { error: error.message };
    }
    throw error;
  }

  const reference = `foodforeveryone${randomBytes(16).toString("hex")}`;
  const requestedFirstDeliveryDate = new Date(
    `${checkout.firstDeliveryDate}T00:00:00.000Z`,
  );
  const { subscription, payment } = await prisma.$transaction(async (transaction) => {
    const subscription = await transaction.subscription.create({
      data: {
        userId: checkout.userId,
        planId: checkout.planId,
        planName: checkout.planName,
        duration: checkout.duration,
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

    const payment = await transaction.payment.create({
      data: {
        subscriptionId: subscription.id,
        reference,
        amountKobo: checkout.amountKobo,
      },
    });

    return { subscription, payment };
  });

  let authorizationUrl: string;
  try {
    const result = await gateway.initializeTransaction({
      email: session.user.email,
      amountKobo: payment.amountKobo,
      reference: payment.reference,
      callbackUrl: new URL(
        "/checkout/confirm",
        process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
      ).toString(),
      subscriptionId: subscription.id,
    });
    authorizationUrl = result.authorizationUrl;
  } catch (error) {
    await prisma.$transaction([
      prisma.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: { status: "FAILED" },
      }),
      prisma.subscription.updateMany({
        where: { id: subscription.id, status: "PENDING_PAYMENT" },
        data: { status: "PAYMENT_FAILED" },
      }),
    ]);

    if (error instanceof PaystackError) {
      return { error: error.message };
    }
    throw error;
  }

  redirect(authorizationUrl);
}
