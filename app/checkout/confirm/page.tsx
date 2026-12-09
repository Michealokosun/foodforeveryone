import type { Metadata } from "next";
import Link from "next/link";
import {
  createPaystackGateway,
  PaystackError,
} from "@/lib/paystack";
import { paymentActivationStore } from "@/lib/subscription-payment-store";
import {
  confirmVerifiedPayment,
  PaymentConfirmationError,
} from "@/lib/subscription-payment";

export const metadata: Metadata = {
  title: "Payment confirmation",
  description: "Confirmation of your Food For Everyone subscription payment.",
};

export const instant = false;

type ConfirmationPageProps = {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
};

export default async function ConfirmationPage({
  searchParams,
}: ConfirmationPageProps) {
  const query = await searchParams;
  const reference = query.reference ?? query.trxref;
  let message = "We couldn’t confirm this payment. Please contact us before trying again.";
  let confirmed = false;

  if (reference) {
    try {
      const gateway = createPaystackGateway(process.env.PAYSTACK_SECRET_KEY ?? "");
      const transaction = await gateway.verifyTransaction(reference);
      await confirmVerifiedPayment({
        reference,
        transaction,
        store: paymentActivationStore,
        paymentConfirmedAt: new Date(),
      });
      confirmed = true;
      message = "Your payment is confirmed and your delivery schedule is active.";
    } catch (error) {
      if (
        error instanceof PaystackError ||
        error instanceof PaymentConfirmationError
      ) {
        message = error.message;
      } else {
        throw error;
      }
    }
  }

  return (
    <main className="account-page" id="main-content">
      <section className="account-card">
        <p className="eyebrow">Payment update</p>
        <h1>{confirmed ? "You’re all set" : "Payment not confirmed yet"}</h1>
        <p>{message}</p>
        {confirmed ? (
          <Link className="button button--orange" href="/account">Go to your account</Link>
        ) : (
          <div className="account-card__actions">
            <Link className="button button--outline" href="/account">Check your account</Link>
            <Link className="text-link" href="/contact">Contact us for help</Link>
          </div>
        )}
      </section>
    </main>
  );
}
