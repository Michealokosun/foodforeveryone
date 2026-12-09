import { z } from "zod";
import { subscriptionPlans, type PlanDuration } from "./plans.ts";

const checkoutInputSchema = z.object({
  planId: z.string().min(1),
  duration: z.enum(["monthly", "session"]),
  deliveryWeekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
  firstDeliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export class SubscriptionCheckoutError extends Error {
  readonly code:
    | "INVALID_CHECKOUT"
    | "UNKNOWN_PLAN"
    | "WEEKDAY_COUNT_MISMATCH"
    | "INVALID_FIRST_DELIVERY_DATE";

  constructor(
    message: string,
    code: SubscriptionCheckoutError["code"],
  ) {
    super(message);
    this.name = "SubscriptionCheckoutError";
    this.code = code;
  }
}

export type PreparedSubscriptionCheckout = {
  userId: string;
  planId: string;
  planName: string;
  duration: PlanDuration;
  weeklyQuantity: number;
  totalQuantity: number;
  amountKobo: number;
  deliveryWeekdays: number[];
  firstDeliveryDate: string;
};

function nigeriaDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return `${values.year}-${values.month}-${values.day}`;
}

export function prepareSubscriptionCheckout(
  input: unknown,
  userId: string,
  now: Date = new Date(),
): PreparedSubscriptionCheckout {
  const parsed = checkoutInputSchema.safeParse(input);
  if (!parsed.success || !userId || Number.isNaN(now.getTime())) {
    throw new SubscriptionCheckoutError(
      "Check the plan and delivery details.",
      "INVALID_CHECKOUT",
    );
  }

  const plan = subscriptionPlans.find(({ id }) => id === parsed.data.planId);
  if (!plan) {
    throw new SubscriptionCheckoutError(
      "That plan is no longer available.",
      "UNKNOWN_PLAN",
    );
  }

  const deliveryWeekdays = [...new Set(parsed.data.deliveryWeekdays)];
  if (
    deliveryWeekdays.length !== parsed.data.deliveryWeekdays.length ||
    deliveryWeekdays.length !== plan.weeklyQuantity
  ) {
    throw new SubscriptionCheckoutError(
      `Choose exactly ${plan.weeklyQuantity} delivery day${plan.weeklyQuantity === 1 ? "" : "s"}.`,
      "WEEKDAY_COUNT_MISMATCH",
    );
  }

  const requestedDate = new Date(`${parsed.data.firstDeliveryDate}T00:00:00.000Z`);
  if (
    Number.isNaN(requestedDate.getTime()) ||
    requestedDate.toISOString().slice(0, 10) !== parsed.data.firstDeliveryDate ||
    !deliveryWeekdays.includes(requestedDate.getUTCDay())
  ) {
    throw new SubscriptionCheckoutError(
      "Choose a valid first delivery date on one of your selected days.",
      "INVALID_FIRST_DELIVERY_DATE",
    );
  }

  const today = new Date(`${nigeriaDateKey(now)}T00:00:00.000Z`);
  const latestFirstDeliveryDate = new Date(today);
  latestFirstDeliveryDate.setUTCDate(latestFirstDeliveryDate.getUTCDate() + 7);
  if (requestedDate <= today || requestedDate > latestFirstDeliveryDate) {
    throw new SubscriptionCheckoutError(
      "Choose a first delivery date within the next seven days.",
      "INVALID_FIRST_DELIVERY_DATE",
    );
  }

  const monthly = parsed.data.duration === "monthly";

  return {
    userId,
    planId: plan.id,
    planName: `${plan.weeklyQuantity} Moi Moi weekly`,
    duration: parsed.data.duration,
    weeklyQuantity: plan.weeklyQuantity,
    totalQuantity: monthly ? plan.monthlyQuantity : plan.sessionQuantity,
    amountKobo: monthly ? plan.monthlyPriceKobo : plan.sessionPriceKobo,
    deliveryWeekdays,
    firstDeliveryDate: parsed.data.firstDeliveryDate,
  };
}
