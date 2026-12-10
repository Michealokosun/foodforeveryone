import { randomBytes } from "node:crypto";
import { formatNaira } from "./plans.ts";
import {
  prepareSubscriptionCheckout,
  type PreparedSubscriptionCheckout,
} from "./subscription-checkout.ts";

type DeliveryAddressSnapshot = {
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  landmark?: string | null;
};

type CreatedManualSubscription = {
  subscriptionId: string;
  reference: string;
  address: DeliveryAddressSnapshot;
};

export type ManualSubscriptionStore = {
  createPending(input: {
    checkout: PreparedSubscriptionCheckout;
    addressId: string;
    reference: string;
  }): Promise<CreatedManualSubscription | null>;
};

export class ManualSubscriptionRequestError extends Error {
  readonly code: "INVALID_PHONE" | "ADDRESS_NOT_FOUND";

  constructor(
    message: string,
    code: ManualSubscriptionRequestError["code"],
  ) {
    super(message);
    this.name = "ManualSubscriptionRequestError";
    this.code = code;
  }
}

function weekdayNames(weekdays: number[]) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return weekdays.map((weekday) => days[weekday]).join(", ");
}

function addressText(address: DeliveryAddressSnapshot) {
  return [
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.landmark ? `Near ${address.landmark}` : null,
  ]
    .filter(Boolean)
    .join(", ");
}

export async function createManualSubscriptionRequest(input: {
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  addressId: string;
  checkoutInput: unknown;
  whatsappNumber: string;
  store: ManualSubscriptionStore;
  now?: Date;
}) {
  const checkout = prepareSubscriptionCheckout(
    input.checkoutInput,
    input.userId,
    input.now,
  );
  const phone = input.whatsappNumber.replace(/\D/g, "");
  if (!/^[1-9]\d{7,14}$/.test(phone)) {
    throw new ManualSubscriptionRequestError(
      "The business WhatsApp number is not configured correctly.",
      "INVALID_PHONE",
    );
  }

  const reference = `FFE-${randomBytes(8).toString("hex").toUpperCase()}`;
  const created = await input.store.createPending({
    checkout,
    addressId: input.addressId,
    reference,
  });

  if (!created) {
    throw new ManualSubscriptionRequestError(
      "That delivery address is no longer available.",
      "ADDRESS_NOT_FOUND",
    );
  }

  const message = [
    "Hello Food For Everyone, I have made payment for my subscription and here is my receipt.",
    `Name: ${input.userName}`,
    `Email: ${input.userEmail}`,
    `Phone: ${input.userPhone}`,
    `Subscription reference: ${created.reference}`,
    `Subscription: ${created.subscriptionId}`,
    `Plan: ${checkout.planName}`,
    `Duration: ${checkout.duration === "monthly" ? "Calendar month" : "Academic session (9 months)"}`,
    `Amount: ${formatNaira(checkout.amountKobo)}`,
    `Deliveries: ${checkout.totalQuantity} Moi Moi`,
    `Delivery days: ${weekdayNames(checkout.deliveryWeekdays)}`,
    `First requested delivery: ${checkout.firstDeliveryDate}`,
    `Delivery address: ${addressText(created.address)}`,
    "Please review and confirm my payment. I will attach my receipt in this chat.",
  ].join("\n");
  const whatsappUrl = new URL(`https://wa.me/${phone}`);
  whatsappUrl.searchParams.set("text", message);

  return {
    subscriptionId: created.subscriptionId,
    reference: created.reference,
    planName: checkout.planName,
    whatsappUrl: whatsappUrl.toString(),
  };
}
