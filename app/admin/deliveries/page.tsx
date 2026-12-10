import type { Metadata } from "next";
import { connection } from "next/server";
import { DeliveryStatusForm } from "./delivery-status-form";
import { getAdminDateRange } from "@/lib/admin-overview";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Deliveries",
  description: "Upcoming, overdue, and completed delivery operations.",
};

export const instant = false;

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default async function AdminDeliveriesPage() {
  await connection();
  const range = getAdminDateRange(new Date());
  const [overdue, upcoming] = await Promise.all([
    prisma.delivery.findMany({
      where: {
        status: "SCHEDULED",
        scheduledFor: { lt: range.today },
        subscription: { status: "ACTIVE" },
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
      orderBy: { scheduledFor: "asc" },
      take: 50,
    }),
    prisma.delivery.findMany({
      where: {
        status: "SCHEDULED",
        scheduledFor: { gte: range.today, lt: range.weekEnd },
        subscription: {
          status: "ACTIVE",
          endDate: { gte: range.today },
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
      take: 100,
    }),
  ]);

  const rows = (items: typeof upcoming, isOverdue: boolean) => (
    <div className="admin-delivery-list">
      {items.map((delivery) => (
        <article className="admin-delivery-card" key={delivery.id}>
          <div className="admin-delivery-card__date">
            <strong>{formatDate(delivery.scheduledFor)}</strong>
            {isOverdue && <span className="admin-status admin-status--overdue">Overdue</span>}
          </div>
          <div className="admin-delivery-card__customer">
            <strong>{delivery.subscription.user.name}</strong>
            <span>{delivery.subscription.user.phone}</span>
            <span>{delivery.subscription.planName}</span>
          </div>
          <p>
            {delivery.subscription.deliveryAddressLine1},{" "}
            {delivery.subscription.deliveryCity},{" "}
            {delivery.subscription.deliveryState}
          </p>
          {delivery.scheduledFor <= range.today ? (
            <DeliveryStatusForm deliveryId={delivery.id} />
          ) : (
            <span className="admin-status">Scheduled</span>
          )}
        </article>
      ))}
    </div>
  );

  return (
    <main className="account-page account-page--dashboard" id="main-content">
      <div className="admin-dashboard">
        <header className="account-dashboard__header admin-page-header">
          <div>
            <p className="eyebrow">Delivery operations</p>
            <h1>Deliveries</h1>
            <p>Track overdue orders and scheduled deliveries for the next seven days.</p>
          </div>
        </header>

        <section aria-labelledby="overdue-deliveries-heading" className="admin-panel">
          <header className="admin-panel__header">
            <div>
              <p className="eyebrow">Needs attention</p>
              <h2 id="overdue-deliveries-heading">Overdue deliveries</h2>
            </div>
            <span className="admin-count-badge">{overdue.length}</span>
          </header>
          {overdue.length ? rows(overdue, true) : <p className="admin-empty-note">No overdue deliveries.</p>}
        </section>

        <section aria-labelledby="upcoming-deliveries-heading" className="admin-panel">
          <header className="admin-panel__header">
            <div>
              <p className="eyebrow">Today and next seven days</p>
              <h2 id="upcoming-deliveries-heading">Upcoming deliveries</h2>
            </div>
            <span className="admin-count-badge">{upcoming.length}</span>
          </header>
          {upcoming.length ? rows(upcoming, false) : <p className="admin-empty-note">No upcoming deliveries.</p>}
        </section>
      </div>
    </main>
  );
}
