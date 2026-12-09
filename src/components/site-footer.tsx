import Link from "next/link";
import { businessContact } from "@/lib/site";
import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div className="footer-brand">
          <Link className="brand brand--footer" href="/">
            <span aria-hidden="true" className="brand__mark">
              <Image
                alt="Food For Everyone logo"
                className="brand__logo"
                width="40"
                height="40"
                src="/Food for Everyone Family Logo.png"
              />
            </span>
            <span className="brand__text">
              <strong>Food For Everyone</strong>
              <span>Good food. Better days.</span>
            </span>
          </Link>
          <p>Freshly made Moi Moi, delivered with care around your UNiversity.</p>
        </div>

        <div className="footer-links">
          <h2>Explore</h2>
          <Link href="/plans">Subscription plans</Link>
          <Link href="/how-to-subscribe">How it works</Link>
          <Link href="/about">About us</Link>
          <Link href="/faqs">FAQs</Link>
        </div>

        <div className="footer-links">
          <h2>Need a hand?</h2>
          <a href={businessContact.whatsappUrl} rel="noreferrer" target="_blank">
            Chat with us on WhatsApp
          </a>
          <Link href="/contact">Contact</Link>
          <Link href="/login">My plan</Link>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© Food For Everyone</span>
        <span>Fresh · Hygienic · Made for UNIBEN</span>
      </div>
    </footer>
  );
}
