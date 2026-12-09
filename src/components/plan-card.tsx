import Image from "next/image";
import Link from "next/link";
import { formatNaira, type PlanDuration, type SubscriptionPlan } from "@/lib/plans";

type PlanCardProps = {
  imageSrc?: string;
  plan: SubscriptionPlan;
  duration: PlanDuration;
};

export function PlanCard({ imageSrc, plan, duration }: PlanCardProps) {
  const isMonthly = duration === "monthly";
  const quantity = isMonthly ? plan.monthlyQuantity : plan.sessionQuantity;
  const price = isMonthly ? plan.monthlyPriceKobo : plan.sessionPriceKobo;
  const termLabel = isMonthly ? "/ month" : "/ 9 months";

  return (
    <article
      className={`plan-card${plan.featured ? " plan-card--featured" : ""}`}
    >
      {plan.featured && <span className="plan-card__badge">Most popular</span>}
      {imageSrc && (
        <div className="plan-card__image">
          <Image
            alt={`Fresh Moi Moi for the ${plan.weeklyQuantity}-per-week plan`}
            fill
            sizes="(max-width: 760px) 100vw, (max-width: 1100px) 30vw, 360px"
            src={imageSrc}
          />
        </div>
      )}
      <span className="plan-card__frequency">
        {plan.weeklyQuantity} Moi Moi / week
      </span>
      <h3>
        {plan.weeklyQuantity} Moi Moi
        <span>each week</span>
      </h3>
      <p className="plan-card__description">{plan.description}</p>
      <div className="plan-card__price">
        <strong>{formatNaira(price)}</strong>
        <span>{termLabel}</span>
      </div>
      <div className="plan-card__quantity">
        <span>{quantity}</span>
        <span>Moi Moi included</span>
      </div>
      <Link
        className={`button ${plan.featured ? "button--orange" : "button--outline"}`}
        href={`/register?plan=${plan.id}&duration=${duration}`}
      >
        Choose this plan
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
