import type { Metadata } from "next";
import Link from "next/link";
import { businessContact } from "@/lib/site";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Food For Everyone about Moi Moi subscriptions around UNIBEN.",
};

export default function ContactPage() {
  return (
    <main id="main-content">
      <section className="page-intro page-intro--center">
        <p className="eyebrow">We&apos;re happy to help</p>
        <h1>Let&apos;s talk Moi Moi.</h1>
        <p>
          Need help choosing a plan or have a question about delivery? Send us
          a message.
        </p>
      </section>
      <section className="contact-card">
        <span aria-hidden="true" className="contact-card__icon"><Image src="/icons8-whatsapp-50(1).png" alt="WhatsApp" width={24} height={24} /></span>
        <div>
          <p className="eyebrow">WhatsApp</p>
          <h2>Talk to our team</h2>
          <p>Message us and we&apos;ll get back to you as soon as we can.</p>
        </div>
        <a
          className="button button--orange"
          href={businessContact.whatsappUrl}
          rel="noreferrer"
          target="_blank"
        >
          Message on WhatsApp <span aria-hidden="true">→</span>
        </a>
        <p className="contact-card__number">{businessContact.displayPhone}</p>
      </section>
      <div className="contact-secondary">
        <p>Looking for a quick answer?</p>
        <Link className="text-link" href="/faqs">
          Browse the FAQs <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
