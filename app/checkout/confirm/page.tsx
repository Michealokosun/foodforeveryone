import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Payment confirmation",
  description: "Confirmation of your Food For Everyone subscription payment.",
};

export const instant = false;

export default function ConfirmationPage() {
  return (
    <main className="account-page" id="main-content">
      <section className="account-card">
        <p className="eyebrow">Payment update</p>
        <h1>Paystack payments are paused</h1>
        <p>Please return to checkout and use the manual bank transfer option.</p>
        <Link className="button button--orange" href="/plans">Browse plans</Link>
      </section>
    </main>
  );
}
