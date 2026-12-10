import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { formatNaira } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { adminOverviewStore } from "@/lib/admin-overview-store";
import { getAdminOverview } from "@/lib/admin-overview";

export const metadata: Metadata = {
  title: "Admin overview",
  description: "Food For Everyone operations overview.",
};

export const instant = false;

function formatDeliveryDate(date: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

function getWhatsAppNumber(phone: string) {
  const trimmedPhone = phone.trim();
  let digits = trimmedPhone.replace(/\D/g, "");

  if (trimmedPhone.startsWith("00")) {
    digits = digits.slice(2);
  } else if (!trimmedPhone.startsWith("+")) {
    if (digits.startsWith("0")) {
      digits = `234${digits.slice(1)}`;
    } else if (digits.length === 10) {
      digits = `234${digits}`;
    }
  }

  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

export default async function AdminPage() {
  await connection();
  const overview = await getAdminOverview(adminOverviewStore);
  const upcomingDeliveries = await prisma.delivery.findMany({
    where: {
      status: "SCHEDULED",
      scheduledFor: { gte: overview.today, lt: overview.weekEnd },
      subscription: {
        status: "ACTIVE",
        endDate: { gte: overview.today },
      },
    },
    select: {
      id: true,
      scheduledFor: true,
      subscription: {
        select: {
          planName: true,
          deliveryAddressLine1: true,
          deliveryCity: true,
          deliveryState: true,
          user: { select: { name: true, phone: true } },
        },
      },
    },
    orderBy: [{ scheduledFor: "asc" }, { id: "asc" }],
    take: 8,
  });

  const cards = [
    { label: "Customer accounts", value: overview.customerCount, href: "/admin/users" },
    { label: "Active subscriptions", value: overview.activeSubscriptionCount, href: "/admin/subscriptions" },
    { label: "Transfers to review", value: overview.pendingReviewCount, href: "/admin/payments" },
    { label: "Deliveries due today", value: overview.deliveriesDueToday, href: "/admin/deliveries" },
  ];

  return (
    <main className="account-page account-page--dashboard" id="main-content">
      <div className="admin-dashboard">
        <header className="account-dashboard__header admin-page-header">
          <div>
            <p className="eyebrow">Operations</p>
            <h1>Overview</h1>
            <p>Today’s activity and what needs attention.</p>
          </div>
          <p className="admin-page-header__date">
            {new Intl.DateTimeFormat("en-NG", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "Africa/Lagos",
            }).format(new Date())}
          </p>
        </header>

        <section aria-label="Key business metrics" className="admin-metric-grid">
          {cards.map(({ label, value, href }) => (
            <Link className="admin-metric-card" href={href} key={label}>
              <span>{label}</span>
              <strong>{value.toLocaleString("en-NG")}</strong>
              <small>View details <span aria-hidden="true">→</span></small>
            </Link>
          ))}
          <article className="admin-metric-card admin-metric-card--revenue">
            <span>Collected this calendar month</span>
            <strong>{formatNaira(overview.collectedThisMonthKobo)}</strong>
            <small>Confirmed payments</small>
          </article>
        </section>

        <section aria-labelledby="admin-deliveries-preview" className="admin-panel">
          <header className="admin-panel__header">
            <div>
              <p className="eyebrow">Next seven days</p>
              <h2 id="admin-deliveries-preview">Upcoming deliveries</h2>
            </div>
            <Link className="text-link" href="/admin/deliveries">View all deliveries →</Link>
          </header>
          {upcomingDeliveries.length === 0 ? (
            <p className="admin-empty-note">There are no scheduled deliveries in the next seven days.</p>
          ) : (
            <div className="admin-delivery-list">
              {upcomingDeliveries.map((delivery) => {
                const whatsappNumber = getWhatsAppNumber(delivery.subscription.user.phone);

                return (
                  <article className="admin-delivery-row" key={delivery.id}>
                    <div className="admin-delivery-row__date">
                      <strong>{formatDeliveryDate(delivery.scheduledFor)}</strong>
                      <span>{delivery.subscription.planName}</span>
                    </div>
                    <div>
                      <strong>{delivery.subscription.user.name}</strong>
                      <span>{delivery.subscription.user.phone}</span>
                    </div>
                    <div className="admin-delivery-row__address">
                      <span>
                        {delivery.subscription.deliveryAddressLine1},{" "}
                        {delivery.subscription.deliveryCity},{" "}
                        {delivery.subscription.deliveryState}
                      </span>
                    </div>
                    <div className="admin-delivery-contact">
                      {whatsappNumber ? (
                        <a
                          href={`https://wa.me/${whatsappNumber}`}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          Message on WhatsApp
                        </a>
                      ) : (
                        <span>WhatsApp unavailable</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section aria-label="Quick operations" className="admin-quick-links">
          <Link className="admin-quick-link" href="/admin/payments">
            <span className="eyebrow">Action needed</span>
            <strong>Review manual transfers</strong>
            <span>Verify WhatsApp receipts and activate subscriptions →</span>
          </Link>
          <Link className="admin-quick-link" href="/admin/subscriptions">
            <span className="eyebrow">Customer plans</span>
            <strong>Manage subscriptions</strong>
            <span>See active plans, dates, and upcoming deliveries →</span>
          </Link>
        </section>
      </div>
    </main>
  );
}
