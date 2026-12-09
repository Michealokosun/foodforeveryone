import { subscriptionPlans } from "@/lib/plans";

export function getCheckoutUrl(planId?: string, duration?: string) {
  if (
    !planId ||
    !subscriptionPlans.some(({ id }) => id === planId) ||
    (duration !== "monthly" && duration !== "session")
  ) {
    return "/account";
  }

  const query = new URLSearchParams({
    plan: planId,
    duration,
  });
  return `/checkout?${query.toString()}`;
}
