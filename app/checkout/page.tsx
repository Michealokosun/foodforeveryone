import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckoutForm } from "./checkout-form";
import { requireUser } from "@/lib/auth-guard";
import { formatNaira, subscriptionPlans } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { getManualPaymentConfig } from "@/lib/manual-payment-config";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Complete your subscription",
  description: "Choose your delivery schedule and pay by bank transfer.",
};

export const instant = false;

type CheckoutPageProps = {
  searchParams: Promise<{ plan?: string; duration?: string }>;
};

function dateKeyInNigeria(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const [session, query] = await Promise.all([requireUser(), searchParams]);
  const plan = subscriptionPlans.find(({ id }) => id === query.plan);
  const duration = query.duration;

  if (!plan || (duration !== "monthly" && duration !== "session")) {
    notFound();
  }

  const addressList = await prisma.deliveryAddress.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      state: true,
      postalCode: true,
      landmark: true,
      isDefault: true,
    },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });

  if (addressList.length === 0) {
    redirect("/account/profile?checkout=address-required");
  }

  const today = new Date(`${dateKeyInNigeria(new Date())}T00:00:00.000Z`);
  const firstDateMin = new Date(today);
  firstDateMin.setUTCDate(firstDateMin.getUTCDate() + 1);
  const firstDateMax = new Date(today);
  firstDateMax.setUTCDate(firstDateMax.getUTCDate() + 7);
  const amountKobo =
    duration === "monthly" ? plan.monthlyPriceKobo : plan.sessionPriceKobo;
  const planName = `${plan.weeklyQuantity} Moi Moi weekly`;
  const paymentConfig = getManualPaymentConfig();

  return (
    <main className="account-page account-page--dashboard" id="main-content">
      <div className="checkout-page">
        <header className="checkout-page__header">
           <p className="checkout-page__back">
            <span><Image src="/arrow-left-svgrepo-com.svg" alt="Back to plans" width={20} height={20} /></span>
          <Link className="text-link" href="/plans">Back to plans</Link>
        </p>
          {/* <p className="eyebrow">One more step</p> */}
          <h1>Set up your deliveries</h1>
          <p>Choose your delivery days, first arrival date, and address before bank transfer.</p>
        </header>
        <section className="checkout-card">
          <div className="checkout-card__plan">
            <div>
              <p className="eyebrow">Your selection</p>
              <h2>{planName}</h2>
              <p>{duration === "monthly" ? "Calendar month" : "Full academic session · 9 months"}</p>
            </div>
            <strong>{formatNaira(amountKobo)}</strong>
          </div>
          <CheckoutForm
            addressList={addressList}
            amountKobo={amountKobo}
            duration={duration}
            firstDateMax={firstDateMax.toISOString().slice(0, 10)}
            firstDateMin={firstDateMin.toISOString().slice(0, 10)}
            planId={plan.id}
            planName={planName}
            weeklyQuantity={plan.weeklyQuantity}
            paymentDetails={paymentConfig ? {
              bankName: paymentConfig.bankName,
              accountName: paymentConfig.accountName,
              accountNumber: paymentConfig.accountNumber,
            } : null}
          />
        </section>
       
      </div>
    </main>
  );
}
