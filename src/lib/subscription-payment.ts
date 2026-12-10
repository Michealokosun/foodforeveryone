import type { VerifiedPaystackTransaction } from "@/lib/paystack";
import {
  createDeliverySchedule,
  type DeliverySchedule,
  type SubscriptionDuration,
} from "./subscription-schedule.ts";

type PaymentForConfirmation = {
  id: string;
  reference: string;
  provider: string;
  amountKobo: number;
  currency: string;
  status: string;
  gatewayTransactionId?: string | null;
  subscription: {
    id: string;
    status: string;
    duration: SubscriptionDuration;
    totalQuantity: number;
    deliveryWeekdays: number[];
    requestedFirstDeliveryDate: string;
  };
};

export type PaymentActivationInput = {
  paymentId: string;
  subscriptionId: string;
  transactionId: string | null;
  pendingSubscriptionStatus: "PENDING_PAYMENT" | "PENDING_REVIEW";
  paidAt: Date;
  schedule: DeliverySchedule;
};

export type PaymentActivationStore = {
  findByReference(reference: string): Promise<PaymentForConfirmation | null>;
  activate(input: PaymentActivationInput): Promise<"activated" | "already_activated">;
};

export class PaymentConfirmationError extends Error {
  readonly code:
    | "PAYMENT_NOT_FOUND"
    | "PAYMENT_NOT_VERIFIED"
    | "PAYMENT_PROVIDER_MISMATCH"
    | "PAYMENT_DETAILS_MISMATCH"
    | "PAYMENT_STATE_CONFLICT";

  constructor(
    message: string,
    code: PaymentConfirmationError["code"],
  ) {
    super(message);
    this.name = "PaymentConfirmationError";
    this.code = code;
  }
}

export async function confirmVerifiedPayment(input: {
  reference: string;
  transaction: VerifiedPaystackTransaction;
  store: PaymentActivationStore;
  paymentConfirmedAt: Date;
}) {
  const payment = await input.store.findByReference(input.reference);

  if (!payment) {
    throw new PaymentConfirmationError(
      "No pending payment matches this reference.",
      "PAYMENT_NOT_FOUND",
    );
  }

  if (payment.provider !== "paystack") {
    throw new PaymentConfirmationError(
      "This payment was not created through Paystack.",
      "PAYMENT_PROVIDER_MISMATCH",
    );
  }

  if (input.transaction.status !== "success") {
    throw new PaymentConfirmationError(
      "Paystack has not confirmed this payment as successful.",
      "PAYMENT_NOT_VERIFIED",
    );
  }

  if (
    input.transaction.reference !== payment.reference ||
    input.transaction.reference !== input.reference ||
    input.transaction.amount !== payment.amountKobo ||
    input.transaction.currency !== payment.currency
  ) {
    throw new PaymentConfirmationError(
      "The verified payment details do not match the pending purchase.",
      "PAYMENT_DETAILS_MISMATCH",
    );
  }

  if (payment.status === "PAID" && payment.subscription.status === "ACTIVE") {
    return { status: "already_activated" as const };
  }

  if (
    payment.status !== "PENDING" ||
    payment.subscription.status !== "PENDING_PAYMENT"
  ) {
    throw new PaymentConfirmationError(
      "The purchase is no longer waiting for payment.",
      "PAYMENT_STATE_CONFLICT",
    );
  }

  const schedule = createDeliverySchedule({
    paymentConfirmedAt: input.paymentConfirmedAt,
    requestedFirstDeliveryDate: payment.subscription.requestedFirstDeliveryDate,
    deliveryWeekdays: payment.subscription.deliveryWeekdays,
    duration: payment.subscription.duration,
    quantity: payment.subscription.totalQuantity,
  });

  const status = await input.store.activate({
    paymentId: payment.id,
    subscriptionId: payment.subscription.id,
    transactionId: input.transaction.id,
    pendingSubscriptionStatus: "PENDING_PAYMENT",
    paidAt: input.paymentConfirmedAt,
    schedule,
  });

  return { status, schedule };
}

export async function approveManualPayment(input: {
  reference: string;
  store: PaymentActivationStore;
  paymentConfirmedAt: Date;
}) {
  const payment = await input.store.findByReference(input.reference);

  if (!payment) {
    throw new PaymentConfirmationError(
      "No pending manual payment matches this reference.",
      "PAYMENT_NOT_FOUND",
    );
  }

  if (payment.provider !== "manual_transfer") {
    throw new PaymentConfirmationError(
      "This payment was not submitted for manual transfer review.",
      "PAYMENT_PROVIDER_MISMATCH",
    );
  }

  if (payment.status === "PAID" && payment.subscription.status === "ACTIVE") {
    return { status: "already_activated" as const };
  }

  if (
    payment.status !== "PENDING" ||
    payment.subscription.status !== "PENDING_REVIEW"
  ) {
    throw new PaymentConfirmationError(
      "The manual payment is no longer waiting for review.",
      "PAYMENT_STATE_CONFLICT",
    );
  }

  const schedule = createDeliverySchedule({
    paymentConfirmedAt: input.paymentConfirmedAt,
    requestedFirstDeliveryDate: payment.subscription.requestedFirstDeliveryDate,
    deliveryWeekdays: payment.subscription.deliveryWeekdays,
    duration: payment.subscription.duration,
    quantity: payment.subscription.totalQuantity,
  });

  const status = await input.store.activate({
    paymentId: payment.id,
    subscriptionId: payment.subscription.id,
    transactionId: null,
    pendingSubscriptionStatus: "PENDING_REVIEW",
    paidAt: input.paymentConfirmedAt,
    schedule,
  });

  return { status, schedule };
}
