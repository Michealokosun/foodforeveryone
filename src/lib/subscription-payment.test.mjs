import assert from "node:assert/strict";
import test from "node:test";
import {
  approveManualPayment,
  confirmVerifiedPayment,
} from "./subscription-payment.ts";

function createPendingPayment() {
  return {
    id: "payment-1",
    reference: "sub_test_123",
    provider: "paystack",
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

test("manual payment approval activates once and creates the delivery schedule", async () => {
  const payment = createPendingPayment();
  payment.provider = "manual_transfer";
  payment.reference = "FFE-MANUAL-123";
  payment.subscription.status = "PENDING_REVIEW";
  const store = createStore(payment);
  const input = {
    reference: payment.reference,
    store,
    paymentConfirmedAt: new Date("2026-03-01T12:00:00.000Z"),
  };

  const result = await approveManualPayment(input);

  assert.equal(result.status, "activated");
  assert.equal(store.payment.status, "PAID");
  assert.equal(store.payment.subscription.status, "ACTIVE");
  assert.equal(store.payment.schedule.deliveryDates.length, 8);

  const duplicate = await approveManualPayment(input);
  assert.equal(duplicate.status, "already_activated");
  assert.equal(store.activations, 1);
});

test("manual approval refuses a payment that is not pending review", async () => {
  const payment = createPendingPayment();
  payment.provider = "manual_transfer";
  payment.subscription.status = "PENDING_PAYMENT";
  const store = createStore(payment);

  await assert.rejects(
    approveManualPayment({
      reference: payment.reference,
      store,
      paymentConfirmedAt: new Date("2026-03-01T12:00:00.000Z"),
    }),
    { code: "PAYMENT_STATE_CONFLICT" },
  );
  assert.equal(store.activations, 0);
});
