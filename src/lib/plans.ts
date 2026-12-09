export type PlanDuration = "monthly" | "session";

export type SubscriptionPlan = {
  id: string;
  weeklyQuantity: number;
  monthlyQuantity: number;
  monthlyPriceKobo: number;
  sessionQuantity: number;
  sessionPriceKobo: number;
  description: string;
  featured?: boolean;
};

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "one-weekly",
    weeklyQuantity: 1,
    monthlyQuantity: 4,
    monthlyPriceKobo: 200_000,
    sessionQuantity: 36,
    sessionPriceKobo: 1_800_000,
    description: "A simple weekly meal for lighter appetites.",
  },
  {
    id: "two-weekly",
    weeklyQuantity: 2,
    monthlyQuantity: 8,
    monthlyPriceKobo: 400_000,
    sessionQuantity: 72,
    sessionPriceKobo: 3_600_000,
    description: "A little extra for a busy week.",
    featured: true,
  },
  {
    id: "three-weekly",
    weeklyQuantity: 3,
    monthlyQuantity: 12,
    monthlyPriceKobo: 600_000,
    sessionQuantity: 108,
    sessionPriceKobo: 5_400_000,
    description: "More portions for sharing or stocking up.",
  },
];

export function formatNaira(amountKobo: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amountKobo / 100);
}
