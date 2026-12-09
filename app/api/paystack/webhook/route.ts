import {
  createPaystackGateway,
  handlePaystackWebhook,
} from "@/lib/paystack";
import { paymentActivationStore } from "@/lib/subscription-payment-store";
import { confirmVerifiedPayment } from "@/lib/subscription-payment";

export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
  const gateway = createPaystackGateway(secret);

  return handlePaystackWebhook(request, {
    secret,
    verifyTransaction: (reference) => gateway.verifyTransaction(reference),
    confirmPayment: async (reference, transaction) =>
      confirmVerifiedPayment({
        reference,
        transaction,
        store: paymentActivationStore,
        paymentConfirmedAt: new Date(),
      }),
  });
}
