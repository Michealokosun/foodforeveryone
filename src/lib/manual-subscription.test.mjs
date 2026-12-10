import assert from "node:assert/strict";
import test from "node:test";
import { createManualSubscriptionRequest } from "./manual-subscription.ts";

function createStore() {
  return {
    created: null,
    async createPending(input) {
      this.created = input;
      return {
        subscriptionId: "subscription-1",
        reference: input.reference,
        address: {
          addressLine1: "12 Campus Road",
          city: "Benin City",
          state: "Edo",
        },
      };
    },
  };
}

const requestInput = {
  userId: "customer-1",
  userName: "Ada Customer",
  userEmail: "ada@example.com",
  userPhone: "08012345678",
  addressId: "address-1",
  checkoutInput: {
    planId: "two-weekly",
    duration: "monthly",
    deliveryWeekdays: [1, 3],
    firstDeliveryDate: "2026-03-02",
  },
  whatsappNumber: "+2348012345678",
  now: new Date("2026-03-01T12:00:00.000Z"),
};

test("manual payment request saves server-priced plan details and builds a WhatsApp receipt message", async () => {
  const store = createStore();
  const result = await createManualSubscriptionRequest({
    ...requestInput,
    store,
  });

  assert.equal(store.created.checkout.amountKobo, 400_000);
  assert.equal(store.created.checkout.totalQuantity, 8);
  assert.equal(store.created.addressId, "address-1");
  assert.equal(store.created.checkout.duration, "monthly");
  assert.equal(result.subscriptionId, "subscription-1");
  assert.equal(result.planName, "2 Moi Moi weekly");

  const whatsappUrl = new URL(result.whatsappUrl);
  assert.equal(whatsappUrl.pathname, "/2348012345678");
  const message = whatsappUrl.searchParams.get("text");
  assert.match(message, /I have made payment for my subscription and here is my receipt/);
  assert.match(message, /Ada Customer/);
  assert.match(message, /2 Moi Moi weekly/);
  assert.match(message, /₦4,000/);
  assert.match(message, /subscription-1/);
  assert.match(message, /12 Campus Road, Benin City, Edo/);
});

test("manual payment request rejects an invalid weekday count without creating a record", async () => {
  const store = createStore();

  await assert.rejects(
    createManualSubscriptionRequest({
      ...requestInput,
      checkoutInput: {
        ...requestInput.checkoutInput,
        deliveryWeekdays: [1],
      },
      store,
    }),
    { code: "WEEKDAY_COUNT_MISMATCH" },
  );
  assert.equal(store.created, null);
});
