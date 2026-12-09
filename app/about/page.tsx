import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Food For Everyone brings freshly made Moi Moi to students and staff around UNIBEN.",
};

export default function AboutPage() {
  return (
    <main id="main-content">
      <section className="page-intro page-intro--left">
        <p className="eyebrow">Good food. Better days.</p>
        <h1>A little more care in every meal.</h1>
        <p>
          Food For Everyone is here to make a much-loved, satisfying meal a
          little easier to enjoy during a busy week.
        </p>
      </section>
      <section className="about-story">
        <div className="about-story__art" aria-hidden="true">
          <div className="about-story__circle">
            <span>Made</span>
            <strong>with care</strong>
            <span>for everyone</span>
          </div>
          <span className="about-story__spark about-story__spark--one">✳</span>
          <span className="about-story__spark about-story__spark--two">✦</span>
        </div>
        <div className="about-story__copy">
          <p className="eyebrow">Our little promise</p>
          <h2>Freshly made, hygienically packed, delivered reliably.</h2>
          <p>
            We are building a simple way for UNIBEN students and staff to
            subscribe to Moi Moi for the week or the academic session. Pick
            your quantity and delivery days; we&apos;ll take care of the rest
            as the service grows.
          </p>
          <p>
            Our starting point is the UNIBEN community and nearby delivery
            locations in Benin City.
          </p>
          <Link className="text-link" href="/how-to-subscribe">
            See how subscriptions work <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
      <section className="values-row">
        <article><span>01</span><h2>Fresh</h2><p>Prepared with care for your delivery day.</p></article>
        <article><span>02</span><h2>Thoughtful</h2><p>Simple plans that fit different appetites.</p></article>
        <article><span>03</span><h2>For everyone</h2><p>Made for students and staff around UNIBEN.</p></article>
      </section>
    </main>
  );
}
