"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

type WelcomeGateProps = {
  children: ReactNode;
};

export function WelcomeGate({ children }: WelcomeGateProps) {
  const router = useRouter();

  function getStarted() {
    try {
      window.localStorage.setItem("food-for-everyone-intro-seen", "true");
    } catch {
      document.cookie =
        "foodForEveryoneIntroSeen=true; Max-Age=31536000; Path=/; SameSite=Lax";
    }
    document.documentElement.dataset.introSeen = "true";
    router.replace("/");
  }

  return (
    <>
      <section
        aria-labelledby="welcome-title"
        className="welcome-screen"
        role="region"
      >
        <div aria-hidden="true" className="welcome-screen__photo">
          <Image
            alt=""
            fill
            priority
            sizes="(max-width: 1000px) 100vw, 1000px"
            src="/moi-moi-intro.jpg"
          />
        </div>
        <div aria-hidden="true" className="welcome-screen__shade" />
        <span aria-hidden="true" className="welcome-spark welcome-spark--one">
         <Image 
         src="/icons8-mint-48.png"
         alt="flame spark"
         width={20}
         height={20}
         loading="eager"
         />
        </span>
        <span aria-hidden="true" className="welcome-spark welcome-spark--two">
          <Image
            src="/icons8-mint-48.png"
            alt="flame spark"
            width={20}
            height={20}
            loading="eager"
          />
        </span>
        <div className="welcome-screen__inner">
          <div className="welcome-copy">
            <p className="welcome-copy__eyebrow">
              Freshly made · Fast delivery
            </p>
            <h1 id="welcome-title">
              Fall in love with
              <br />
              <em>Moi Moi.</em>
            </h1>
            <p className="welcome-copy__description">
              A little goodness for your busy week. Fresh, satisfying Moi Moi
              delivered with care around Your UNiversity.
            </p>
            <button
              className="welcome-start"
              onClick={getStarted}
              type="button"
            >
              Get started <span aria-hidden="true"><Image 
              src="/icons8-right-button-50.png"
              alt="Get started"
              width={20}
              height={20}
            /></span>
            </button>
            {/* <p className="welcome-copy__note">
              Choose your plan. We&apos;ll bring the goodness.
            </p> */}
          </div>
        </div>
      </section>
      <div className="site-shell">{children}</div>
    </>
  );
}
