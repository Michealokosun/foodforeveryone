import assert from "node:assert/strict";
import test from "node:test";
import { markDeliveryDelivered } from "./admin-operations.ts";

function createDeliveryStore(initialStatus = "SCHEDULED", scheduledFor = "2026-03-01") {
  return {
    status: initialStatus,
    scheduledFor,
    async markDelivered(id, today) {
      assert.equal(id, "delivery-1");
      if (this.status === "DELIVERED") return "already_delivered";
      if (this.status !== "SCHEDULED") return "not_scheduled";
      if (this.scheduledFor > today.toISOString().slice(0, 10)) return "not_due";
      this.status = "DELIVERED";
      return "marked";
    },
  };
}

test("admin can mark a due scheduled delivery delivered only once", async () => {
  const store = createDeliveryStore();
  const input = {
    deliveryId: "delivery-1",
    store,
    now: new Date("2026-03-01T12:00:00.000Z"),
  };

  assert.equal((await markDeliveryDelivered(input)).status, "marked");
  assert.equal((await markDeliveryDelivered(input)).status, "already_delivered");
  assert.equal(store.status, "DELIVERED");
});

test("admin cannot mark a future delivery as delivered", async () => {
  await assert.rejects(
    markDeliveryDelivered({
      deliveryId: "delivery-1",
      store: createDeliveryStore("SCHEDULED", "2026-03-02"),
      now: new Date("2026-03-01T12:00:00.000Z"),
    }),
    { code: "DELIVERY_NOT_DUE" },
  );
});

test("admin cannot mark a cancelled delivery as delivered", async () => {
  await assert.rejects(
    markDeliveryDelivered({
      deliveryId: "delivery-1",
      store: createDeliveryStore("CANCELLED"),
      now: new Date("2026-03-01T12:00:00.000Z"),
    }),
    { code: "DELIVERY_NOT_SCHEDULED" },
  );
});
