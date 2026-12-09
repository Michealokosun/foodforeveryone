import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { handlePaystackWebhook } from "./paystack.ts";

const secret = "paystack-test-secret";
const body = JSON.stringify({
  event: "charge.success",
  data: { reference: "sub_test_123" },
});

function signedRequest(payload = body) {
  const signature = createHmac("sha512", secret).update(payload).digest("hex");
  return new Request("https://example.test/api/payments/paystack/webhook", {
    method: "POST",
    headers: { "x-paystack-signature": signature },
    body: payload,
  });
}

test("Paystack webhook rejects requests with an invalid signature", async () => {
  const request = new Request("https://example.test/api/payments/paystack/webhook", {
    method: "POST",
    headers: { "x-paystack-signature": "invalid" },
    body,
  });

  const response = await handlePaystackWebhook(request, {
    secret,
    verifyTransaction: async () => {
      throw new Error("Should not verify an unsigned event.");
    },
    confirmPayment: async () => {
      throw new Error("Should not confirm an unsigned event.");
    },
  });

  assert.equal(response.status, 401);
});

test("Paystack webhook verifies the charge before confirming payment", async () => {
  const verifiedReferences = [];
  const confirmedReferences = [];
  const response = await handlePaystackWebhook(signedRequest(), {
    secret,
    verifyTransaction: async (reference) => {
      verifiedReferences.push(reference);
      return {
        id: 501,
        reference,
        status: "success",
        amount: 400_000,
        currency: "NGN",
      };
    },
    confirmPayment: async (reference, transaction) => {
      assert.equal(transaction.reference, reference);
      confirmedReferences.push(reference);
    },
  });

  assert.equal(response.status, 200);
  assert.deepEqual(verifiedReferences, ["sub_test_123"]);
  assert.deepEqual(confirmedReferences, ["sub_test_123"]);
});
