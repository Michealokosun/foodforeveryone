import Link from "next/link";
import Image  from "next/image";
import { getCurrentSession } from "@/lib/auth-guard";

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

function SiteHeaderContent({ isLoggedIn }: { isLoggedIn: boolean }) {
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
          {isLoggedIn && (
            <>
              <Link className="site-header__account site-header__account--desktop" href="/account/profile" aria-label="Your profile">
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" />
                </svg>
              </Link>
              <Link className="nav-login" href="/account">
                My plan
              </Link>
            </>
          )}
          <Link className="button button--small button--orange" href="/plans">
            Subscribe
          </Link>
        </div>

        {isLoggedIn && (
          <Link className="site-header__account site-header__account--mobile" href="/account/profile" aria-label="Your profile">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" />
            </svg>
          </Link>
        )}

        <details className="mobile-nav">
          <summary aria-label="Open navigation menu">
            <span />
            <span />
            <span />
          </summary>
          <nav aria-label="Mobile navigation">
            <NavigationLinks />
            {isLoggedIn && (
              <>
                <Link href="/account">My plan</Link>
                <Link href="/account/profile">Profile</Link>
              </>
            )}
            <Link className="mobile-nav__cta" href="/plans">
              Browse plans
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

export async function SiteHeader() {
  const session = await getCurrentSession();
  return <SiteHeaderContent isLoggedIn={Boolean(session)} />;
}

export function SiteHeaderFallback() {
  return <SiteHeaderContent isLoggedIn={false} />;
}
