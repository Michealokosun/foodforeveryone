import assert from "node:assert/strict";
import test from "node:test";
import { getAdminOverview } from "./admin-overview.ts";

test("admin overview uses Nigeria calendar dates and returns operational totals", async () => {
  let receivedRange;
  const store = {
    async loadOverview(range) {
      receivedRange = range;
      return {
        customerCount: 42,
        activeSubscriptionCount: 12,
        pendingReviewCount: 3,
        deliveriesDueToday: 5,
        collectedThisMonthKobo: 2_400_000,
      };
    },
  };

  const result = await getAdminOverview(
    store,
    new Date("2026-03-01T00:30:00.000Z"),
  );

  assert.equal(receivedRange.today.toISOString(), "2026-03-01T00:00:00.000Z");
  assert.equal(receivedRange.tomorrow.toISOString(), "2026-03-02T00:00:00.000Z");
  assert.equal(receivedRange.weekEnd.toISOString(), "2026-03-08T00:00:00.000Z");
  assert.equal(receivedRange.monthStart.toISOString(), "2026-02-28T23:00:00.000Z");
  assert.equal(receivedRange.nextMonthStart.toISOString(), "2026-03-31T23:00:00.000Z");
  assert.equal(result.customerCount, 42);
  assert.equal(result.activeSubscriptionCount, 12);
  assert.equal(result.pendingReviewCount, 3);
  assert.equal(result.deliveriesDueToday, 5);
  assert.equal(result.collectedThisMonthKobo, 2_400_000);
});

test("admin overview rejects invalid time input", async () => {
  await assert.rejects(
    getAdminOverview({ async loadOverview() { return {}; } }, new Date("invalid")),
    /valid date/i,
  );
});
