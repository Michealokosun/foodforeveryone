import Link from "next/link";
import { formatNaira } from "@/lib/plans";
import type { UserRole } from "@/lib/auth-roles";

type DashboardSubscription = {
  id: string;
  status: "ACTIVE" | "PENDING_REVIEW";
  planName: string;
  duration: "monthly" | "session";
  startDate: Date | null;
  endDate: Date | null;
  amountKobo: number;
  totalQuantity: number;
  deliveredCount: number;
  nextDelivery: Date | null;
  paymentReference: string | null;
  deliveryAddressLine1: string;
  deliveryCity: string;
  deliveryState: string;
};

function formatDate(date: Date | null) {
  if (!date) return "To be scheduled";
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function SubscriptionDashboard({
  name,
  role,
  subscription,
}: {
  name: string;
  role: UserRole;
  subscription: DashboardSubscription | null;
}) {
  return (
    <main className="account-page account-page--dashboard" id="main-content">
      <div className="account-dashboard">
        <header className="account-dashboard__header">
          <div>
            <p className="eyebrow">Food For Everyone account</p>
            <h1>Welcome, {name}</h1>
            <p>Here’s what’s happening with your Moi Moi subscription.</p>
          </div>
          <div className="account-dashboard__actions">
            {role === "admin" && (
              <Link className="button button--outline" href="/admin">Admin area</Link>
            )}
            {role === "staff" && (
              <Link className="button button--outline" href="/staff">Staff area</Link>
            )}
            <Link className="button button--outline" href="/account/profile">
              Profile & addresses
            </Link>
          </div>
        </header>

        {subscription ? (
          subscription.status === "PENDING_REVIEW" ? (
            <section aria-labelledby="pending-subscription-heading" className="subscription-card subscription-card--pending">
              <div className="subscription-card__topline">
                <div>
                  <p className="eyebrow">Payment under review</p>
                  <h2 id="pending-subscription-heading">{subscription.planName}</h2>
                </div>
                <span className="subscription-card__status">Pending review</span>
              </div>
              <p className="subscription-card__review-message">
                We’re checking your transfer. Your plan will become active after approval, and we’ll email you when it’s ready.
              </p>
              <div className="subscription-card__details">
                <p><span>Amount submitted</span><strong>{formatNaira(subscription.amountKobo)}</strong></p>
                {subscription.paymentReference && (
                  <p><span>Payment reference</span><strong>{subscription.paymentReference}</strong></p>
                )}
                <p><span>Delivery address</span><strong>{subscription.deliveryAddressLine1}, {subscription.deliveryCity}, {subscription.deliveryState}</strong></p>
              </div>
            </section>
          ) : (
          <section aria-labelledby="active-subscription-heading" className="subscription-card">
            <div className="subscription-card__topline">
              <div>
                <p className="eyebrow">Your active subscription</p>
                <h2 id="active-subscription-heading">{subscription.planName}</h2>
              </div>
              <span className="subscription-card__status">Active</span>
            </div>
            <div className="subscription-card__next">
              <p>Next Moi Moi arrives</p>
              <strong>{formatDate(subscription.nextDelivery)}</strong>
            </div>
            <div className="subscription-card__details">
              <p>
                <span> Subscription Plan </span>
                <strong>
                  {subscription.planName}
                  {/* {subscription.duration === "monthly" ? "Calendar month" : "Academic session"} */}
                </strong>
              </p>
              <p>
                <span>Deliveries</span>
                <strong>{subscription.deliveredCount} of {subscription.totalQuantity} delivered</strong>
              </p>
              <p>
                <span>Subscription ends</span>
                <strong>{formatDate(subscription.endDate)}</strong>
              </p>
              <p>
                <span>Delivery address</span>
                <strong>
                  {subscription.deliveryAddressLine1}, {subscription.deliveryCity}, {subscription.deliveryState}
                </strong>
              </p>
              <p>
                <span>Paid</span>
                <strong>{formatNaira(subscription.amountKobo)}</strong>
              </p>
            </div>
          </section>
          )
        ) : (
          <section aria-labelledby="empty-subscription-heading" className="subscription-empty">
            <span aria-hidden="true" className="subscription-empty__icon">🥣</span>
            <p className="eyebrow">No active plan yet</p>
            <h2 id="empty-subscription-heading">Your next Moi Moi starts here.</h2>
            <p>Explore the plans and choose how many fresh portions you’d like each week.</p>
            <Link className="button button--orange" href="/plans">Explore plans</Link>
          </section>
        )}
      </div>
    </main>
  );
}
