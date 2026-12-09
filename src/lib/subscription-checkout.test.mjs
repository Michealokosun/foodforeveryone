import assert from "node:assert/strict";
import test from "node:test";
import { prepareSubscriptionCheckout } from "./subscription-checkout.ts";

test("checkout derives price and quantity from the selected plan", () => {
  const checkout = prepareSubscriptionCheckout(
    {
      planId: "two-weekly",
      duration: "monthly",
      deliveryWeekdays: [1, 3],
      firstDeliveryDate: "2026-03-02",
      amountKobo: 1,
    },
    "customer-1",
    new Date("2026-03-01T12:00:00.000Z"),
  );

  assert.equal(checkout.amountKobo, 400_000);
  assert.equal(checkout.totalQuantity, 8);
  assert.equal(checkout.userId, "customer-1");
});

test("checkout rejects a weekday selection that does not match the plan frequency", () => {
  assert.throws(
    () =>
      prepareSubscriptionCheckout(
        {
          planId: "two-weekly",
          duration: "monthly",
          deliveryWeekdays: [1],
          firstDeliveryDate: "2026-03-02",
        },
        "customer-1",
        new Date("2026-03-01T12:00:00.000Z"),
      ),
    { code: "WEEKDAY_COUNT_MISMATCH" },
  );
});
