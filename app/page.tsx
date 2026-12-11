import Image from "next/image";
import Link from "next/link";
import { PlanCard } from "@/components/plan-card";
import { subscriptionPlans } from "@/lib/plans";
import { getCurrentSession } from "@/lib/auth-guard";

const benefits = [
  {
    number: "01",
    title: "Made fresh",
    description: "Comforting, freshly prepared Moi Moi for your week.",
  },
  {
    number: "02",
    title: "Delivered with care",
    description: "Choose your delivery days around your routine.",
  },
  {
    number: "03",
    title: "A plan that fits",
    description: "Pick a weekly quantity and a subscription duration.",
  },
];

const planImages: Record<string, string> = {
  "one-weekly": "/productimage.jpg",
  "two-weekly": "/productimage1.webp",
  "three-weekly": "/productimage2.webp",
};

export const instant = false;

export default async function Home() {
  const session = await getCurrentSession();
  return (
    <main id="main-content">
      <section className="hero-section">
        <div className="hero-section__inner">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" />
              Made JUST for you
            </p>
            <h1>
              Good food for
              <br />
              <span>your everyday.</span>
            </h1>
            <p className="hero-copy__body">
              Freshly made Moi Moi, delivered to students and staff around
              BENIN CITY. Choose your weekly plan and let us take care of the
              goodness.
            </p>
            <div className="hero-actions">
              <Link className="button button--orange" href="/plans">
                Explore plans <span aria-hidden="true">→</span>
              </Link>
              {
                session ? (<Link className="button button--outline" href="/account">
                My Dashboard
              </Link>):(<Link className="button button--outline" href="/how-to-subscribe">
                How it works
              </Link>)
              }
            </div>
            <div className="hero-proof">
              <span><b aria-hidden="true">✓</b> Freshly prepared</span>
              <span><b aria-hidden="true">✓</b> Hygienically packed</span>
              <span><b aria-hidden="true">✓</b> Within BENIN CITY delivery</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual__image">
              <Image
                alt="Fresh Moi Moi wrapped and ready to enjoy"
                className="hero-photo"
                fill
                priority
                sizes="(max-width: 760px) 100vw, 48vw"
                src="/moi-moi-intro.jpg"
              />
              <span className="hero-photo__label">
               <Image
               src="/icons8-mint-48.png"
               alt="Mint icon"
               width={48}
               height={48}
               loading="eager"
             />
             </span>
            </div>
            <div className="hero-sticker">
              <span>Made</span>
              <strong>fresh</strong>
              <span>with care</span>
            </div>
            <div className="hero-caption">
              <span aria-hidden="true" className="hero-caption__icon"><Image
              src="/icons8-mint-48.png"
              alt="Restaurant icon"
              width={48}
              loading="eager"
              height={48}
            /></span>
              <span>
                <strong>Moi Moi, made with care</strong>
                <small>Simple, satisfying, and ready for your day.</small>
              </span>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="hero-decoration hero-decoration--one" />
        <div aria-hidden="true" className="hero-decoration hero-decoration--two" />
      </section>

      <section aria-labelledby="plans-heading" className="section section--plans">
        <div className="section-heading">
          <p className="eyebrow">Find your weekly rhythm</p>
          <h2 id="plans-heading">Choose your plan</h2>
          <p>Good food, on the days that work for you.</p>
        </div>
        <div className="plan-grid">
          {subscriptionPlans.map((plan) => (
            <PlanCard
              duration="monthly"
              imageSrc={planImages[plan.id]}
              key={plan.id}
              plan={plan}
            />
          ))}
        </div>
        <div className="section-link">
          <Link className="text-link" href="/plans">
            Compare monthly and academic-session plans <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section aria-labelledby="benefits-heading" className="section benefits-section">
        <div className="benefits-section__intro">
          <p className="eyebrow">A better kind of routine</p>
          <h2 id="benefits-heading">
            Your week,
            <br />
            with a little more <em>goodness.</em>
          </h2>
          <p>
            A familiar favourite, prepared with care and brought closer to
            campus life.
          </p>
          <Link className="text-link" href="/about">
            A little about us <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="benefit-list">
          {benefits.map((benefit) => (
            <article className="benefit-item" key={benefit.number}>
              <span className="benefit-item__number">{benefit.number}</span>
              <div>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
              <span aria-hidden="true" className="benefit-item__arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="how-preview">
        <div>
          <p className="eyebrow eyebrow--light">Easy does it</p>
          <h2>Good food is just a few steps away.</h2>
          <p>
            Pick your plan, choose your delivery days, and enjoy freshly made
            Moi Moi through your week.
          </p>
          <Link className="button button--cream" href="/how-to-subscribe">
            See how it works <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="how-preview__steps" aria-label="How to subscribe">
          <span><b>1</b> Choose a plan</span>
          <span><b>2</b> Pick your days</span>
          <span><b>3</b> Enjoy your delivery</span>
        </div>
      </section>

      <section className="closing-cta">
        <div>
          <p className="eyebrow">Ready when you are</p>
          <h2>Make room for something good.</h2>
        </div>
        <Link className="button button--orange" href="/plans">
          Find your plan <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
