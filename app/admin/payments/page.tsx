import type { Metadata } from "next";
import { ApprovalForm } from "../approval-form";
import { formatNaira } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Payment reviews",
  description: "Review manual bank transfers and activate subscriptions.",
};

export const instant = false;

export default async function AdminPaymentsPage() {
  const subscriptions = await prisma.subscription.findMany({
    where: {
      status: "PENDING_REVIEW",
      payments: {
        some: { provider: "manual_transfer", status: "PENDING" },
      },
    },
    include: {
      user: {
        select: { name: true, email: true, phone: true },
      },
      payments: {
        where: { provider: "manual_transfer", status: "PENDING" },
        select: { reference: true, createdAt: true },
        take: 1,
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <main className="account-page account-page--dashboard" id="main-content">
      <div className="admin-dashboard">
        <header className="account-dashboard__header admin-page-header">
          <div>
            <p className="eyebrow">Payments</p>
            <h1>Transfer reviews</h1>
            <p>
              Verify each transfer in WhatsApp before activating its
              subscription.
            </p>
          </div>
          <span className="admin-count-badge">
            {subscriptions.length} awaiting review
          </span>
        </header>

        {subscriptions.length === 0 ? (
          <section className="admin-panel admin-empty">
            <p className="eyebrow">All caught up</p>
            <h2>No payments are waiting for review.</h2>
          </section>
        ) : (
          <div className="admin-review-list">
            {subscriptions.map((subscription) => {
              const payment = subscription.payments[0];
              if (!payment) return null;

              return (
                <article className="admin-review-card" key={subscription.id}>
                  <div className="admin-review-card__header">
                    <div>
                      <p className="eyebrow">Pending transfer</p>
                      <h2>{subscription.planName}</h2>
                    </div>
                    <strong>{formatNaira(subscription.amountKobo)}</strong>
                  </div>
                  <dl className="admin-review-card__details">
                    <div>
                      <dt>Customer</dt>
                      <dd>{subscription.user.name}</dd>
                    </div>
                    <div>
                      <dt>Email</dt>
                      <dd>{subscription.user.email}</dd>
                    </div>
                    <div>
                      <dt>Phone</dt>
                      <dd>{subscription.user.phone}</dd>
                    </div>
                    <div>
                      <dt>Payment reference</dt>
                      <dd>{payment.reference}</dd>
                    </div>
                    <div>
                      <dt>Duration</dt>
                      <dd>
                        {subscription.duration === "monthly"
                          ? "Calendar month"
                          : "Academic session (9 months)"}
                      </dd>
                    </div>
                    <div>
                      <dt>First requested delivery</dt>
                      <dd>
                        {subscription.requestedFirstDeliveryDate
                          .toISOString()
                          .slice(0, 10)}
                      </dd>
                    </div>
                    <div>
                      <dt>Delivery days</dt>
                      <dd>
                        {subscription.deliveryWeekdays
                          .map(
                            (day) =>
                              ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
                                day
                              ],
                          )
                          .join(", ")}
                      </dd>
                    </div>
                    <div>
                      <dt>Delivery address</dt>
                      <dd>
                        {subscription.deliveryAddressLine1},{" "}
                        {subscription.deliveryCity},{" "}
                        {subscription.deliveryState}
                      </dd>
                    </div>
                    <div>
                      <dt>Submitted</dt>
                      <dd>
                        {payment.createdAt.toLocaleString("en-NG", {
                          timeZone: "Africa/Lagos",
                        })}
                      </dd>
                    </div>
                  </dl>
                  <p className="admin-review-card__receipt-note">
                    Check that the WhatsApp receipt matches the amount and
                    reference before approving.
                  </p>
                  <ApprovalForm reference={payment.reference} />
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
