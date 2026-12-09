import assert from "node:assert/strict";
import test from "node:test";
import { confirmVerifiedPayment } from "./subscription-payment.ts";

function createPendingPayment() {
  return {
    id: "payment-1",
    reference: "sub_test_123",
    amountKobo: 400_000,
    currency: "NGN",
    status: "PENDING",
    subscription: {
      id: "subscription-1",
      status: "PENDING_PAYMENT",
      duration: "monthly",
      totalQuantity: 8,
      deliveryWeekdays: [1, 3],
      requestedFirstDeliveryDate: "2026-03-02",
    },
  };
}

function createStore(payment = createPendingPayment()) {
  return {
    payment,
    activations: 0,
    async findByReference(reference) {
      return this.payment.reference === reference ? this.payment : null;
    },
    async activate(input) {
      if (this.payment.status !== "PENDING") {
        return "already_activated";
      }

      this.activations += 1;
      this.payment.status = "PAID";
      this.payment.subscription.status = "ACTIVE";
      this.payment.schedule = input.schedule;
      return "activated";
    },
  };
}

const successfulTransaction = {
  id: "501",
  reference: "sub_test_123",
  status: "success",
  amount: 400_000,
  currency: "NGN",
};

test("verified payment activates a subscription and creates its delivery schedule", async () => {
  const store = createStore();
  const result = await confirmVerifiedPayment({
    reference: "sub_test_123",
    transaction: successfulTransaction,
    store,
    paymentConfirmedAt: new Date("2026-03-01T12:00:00.000Z"),
  });

  assert.equal(result.status, "activated");
  assert.equal(store.payment.subscription.status, "ACTIVE");
  assert.equal(store.payment.schedule.deliveryDates.length, 8);
});

test("a repeated verified payment does not activate or schedule twice", async () => {
  const store = createStore();
  const input = {
    reference: "sub_test_123",
    transaction: successfulTransaction,
    store,
    paymentConfirmedAt: new Date("2026-03-01T12:00:00.000Z"),
  };

  await confirmVerifiedPayment(input);
  const duplicate = await confirmVerifiedPayment(input);

  assert.equal(duplicate.status, "already_activated");
  assert.equal(store.activations, 1);
});

test("payment with a mismatched amount cannot activate the subscription", async () => {
  const store = createStore();

  await assert.rejects(
    confirmVerifiedPayment({
      reference: "sub_test_123",
      transaction: { ...successfulTransaction, amount: 1 },
      store,
      paymentConfirmedAt: new Date("2026-03-01T12:00:00.000Z"),
    }),
    { code: "PAYMENT_DETAILS_MISMATCH" },
  );

  assert.equal(store.activations, 0);
  assert.equal(store.payment.subscription.status, "PENDING_PAYMENT");
});
