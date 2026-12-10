"use client";

import { useState } from "react";
import { PlanCard } from "@/components/plan-card";
import { subscriptionPlans, type PlanDuration } from "@/lib/plans";

export function PlansExplorer() {
  const [duration, setDuration] = useState<PlanDuration>("monthly");

  return (
    <>
      <div aria-label="Subscription duration" className="duration-switch" role="group">
        <button
          aria-pressed={duration === "monthly"}
          className={duration === "monthly" ? "is-selected" : ""}
          onClick={() => setDuration("monthly")}
          type="button"
        >
          Monthly
        </button>
        <button
          aria-pressed={duration === "session"}
          className={duration === "session" ? "is-selected" : ""}
          onClick={() => setDuration("session")}
          type="button"
        >
          Full academic session
          <span>9 months</span>
        </button>
      </div>
      <div className="plan-grid">
        {subscriptionPlans.map((plan) => (
          <PlanCard duration={duration} key={plan.id} plan={plan} />
        ))}
      </div>
      <p className="plan-note">
        Every plan is made fresh and delivered around BENIN CITY. Choose your
        delivery days when you subscribe.
      </p>
    </>
  );
}
