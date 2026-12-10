import type { Metadata } from "next";
import { formatNaira } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Subscriptions",
  description: "Subscription status, customer, and delivery dates.",
};

export const instant = false;

function formatDate(date: Date | null) {
  if (!date) return "Not active yet";
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());
}

export default async function AdminSubscriptionsPage() {
  const subscriptions = await prisma.subscription.findMany({
    include: {
      user: { select: { name: true, email: true, phone: true } },
      deliveries: {
        where: { status: "SCHEDULED" },
        orderBy: { scheduledFor: "asc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  return (
    <main className="account-page account-page--dashboard" id="main-content">
      <div className="admin-dashboard">
        <header className="account-dashboard__header admin-page-header">
          <div>
            <p className="eyebrow">Customer plans</p>
            <h1>Subscriptions</h1>
            <p>Review plan status, term dates, and the next scheduled delivery.</p>
          </div>
          <span className="admin-count-badge">{subscriptions.length} recent plans</span>
        </header>

        {subscriptions.length === 0 ? (
          <section className="admin-panel admin-empty"><p>No subscriptions yet.</p></section>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Customer / plan</th>
                  <th scope="col">Status</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Term</th>
                  <th scope="col">Next delivery</th>
                  <th scope="col">Address</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((subscription) => (
                  <tr key={subscription.id}>
                    <td>
                      <strong>{subscription.user.name}</strong>
                      <span>{subscription.user.email} · {subscription.planName}</span>
                    </td>
                    <td><span className={`admin-status admin-status--${subscription.status.toLowerCase()}`}>{statusLabel(subscription.status)}</span></td>
                    <td>{formatNaira(subscription.amountKobo)}</td>
                    <td>{formatDate(subscription.startDate)} – {formatDate(subscription.endDate)}</td>
                    <td>{formatDate(subscription.deliveries[0]?.scheduledFor ?? null)}</td>
                    <td>{subscription.deliveryAddressLine1}, {subscription.deliveryCity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {subscriptions.length === 100 && (
              <p className="admin-table__note">Showing the 100 most recently updated subscriptions.</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
