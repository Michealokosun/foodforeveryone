import type { Metadata } from "next";
import Link from "next/link";
import { PlansExplorer } from "@/components/plans-explorer";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Subscription plans",
  description:
    "Compare weekly Moi Moi plans for UNIBEN students and staff, with monthly and full academic-session options.",
};

export default function PlansPage() {
  return (
    <main id="main-content">
      <section className="page-intro page-intro--center">
        <p className="eyebrow">A plan for your kind of week</p>
        <h1>Choose your Moi Moi plan.</h1>
        <p>
          Pick how many you would like each week, then choose a monthly or
          full academic-session plan.
        </p>
      </section>
      <section className="section plans-page-section" id="plans">
        <PlansExplorer />
        <div className="included-note">
          <span aria-hidden="true">
            <Image src="/icons8-mint-48.png" alt="" width={48} height={48}loading="eager" />
          </span>
          <p>
            Every plan includes freshly prepared Moi Moi and delivery around
            BENIN CITY. Delivery days are selected during subscription.
          </p>
          <Link href="/how-to-subscribe">How it works →</Link>
        </div>
      </section>
      <section className="plans-help">
        <p>Not sure which option feels right?</p>
        <Link className="text-link" href="/contact">
          We&apos;re happy to help <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
