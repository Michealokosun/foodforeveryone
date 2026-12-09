import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How to subscribe",
  description:
    "See how to choose a Moi Moi plan, set delivery days, and manage delivery confirmations.",
};

const steps = [
  {
    number: "01",
    title: "Choose your plan",
    description:
      "Pick one, two, or three Moi Moi each week, then choose a monthly or full academic-session option.",
  },
  {
    number: "02",
    title: "Tell us where to deliver",
    description:
      "Share your contact details, delivery address, first delivery date, and preferred delivery weekdays.",
  },
  {
    number: "03",
    title: "Complete your payment",
    description:
      "Choose the available payment method and follow the instructions shown during checkout.",
  },
  {
    number: "04",
    title: "Look forward to delivery",
    description:
      "We will remind you two days before a scheduled delivery. You can confirm it or use one of your two skips per subscription.",
  },
];

export default function HowToSubscribePage() {
  return (
    <main id="main-content">
      <section className="page-intro page-intro--left">
        <p className="eyebrow">A few simple steps</p>
        <h1>Good food, made easy.</h1>
        <p>
          Set up your Moi Moi subscription around your week. Here&apos;s how it
          works.
        </p>
      </section>
      <section className="steps-section">
        <div className="steps-list">
          {steps.map((step) => (
            <article className="guide-step" key={step.number}>
              <span className="guide-step__number">{step.number}</span>
              <div>
                <h2>{step.title}</h2>
                <p>{step.description}</p>
              </div>
            </article>
          ))}
        </div>
        <aside className="steps-aside">
          <span aria-hidden="true" className="steps-aside__icon">✳</span>
          <p className="eyebrow">A quick note</p>
          <h2>Your delivery, your choice.</h2>
          <p>
            You can skip up to two individual deliveries per subscription.
            We&apos;ll share the confirmation deadline and skip details before
            checkout is available.
          </p>
          <Link className="text-link" href="/faqs">
            Read the FAQs <span aria-hidden="true">→</span>
          </Link>
        </aside>
      </section>
      <section className="simple-cta">
        <div>
          <h2>Find the plan that fits.</h2>
          <p>Three weekly quantities, with two subscription durations.</p>
        </div>
        <Link className="button button--orange" href="/plans">
          Browse plans <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
