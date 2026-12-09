import Link from "next/link";
import Image  from "next/image";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/plans", label: "Plans" },
  { href: "/how-to-subscribe", label: "How to subscribe" },
  { href: "/about", label: "About" },
  { href: "/faqs", label: "Help" },
];

function NavigationLinks() {
  return navigation.map(({ href, label }) => (
    <Link href={href} key={href}>
      {label}
    </Link>
  ));
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link aria-label="Food For Everyone home" className="brand" href="/">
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
            {/* <span>Moi Moi, made with care</span> */}
          </span>
        </Link>

        <nav aria-label="Main navigation" className="desktop-nav">
          <NavigationLinks />
        </nav>

        <div className="site-header__actions">
          <Link className="nav-login" href="/login">
            My plan
          </Link>
          <Link className="button button--small button--orange" href="/plans">
            Subscribe
          </Link>
        </div>

        <details className="mobile-nav">
          <summary aria-label="Open navigation menu">
            <span />
            <span />
            <span />
          </summary>
          <nav aria-label="Mobile navigation">
            <NavigationLinks />
            <Link href="/login">My plan</Link>
            <Link className="mobile-nav__cta" href="/plans">
              Browse plans
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
