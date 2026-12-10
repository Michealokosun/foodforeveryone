import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Customers",
  description: "Customer accounts and registration details.",
};

export const instant = false;

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default async function AdminUsersPage() {
  const [customerCount, customers] = await Promise.all([
    prisma.user.count({ where: { role: "customer" } }),
    prisma.user.findMany({
      where: { role: "customer" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        institution: true,
        createdAt: true,
        subscriptions: {
          where: { status: "ACTIVE" },
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <main className="account-page account-page--dashboard" id="main-content">
      <div className="admin-dashboard">
        <header className="account-dashboard__header admin-page-header">
          <div>
            <p className="eyebrow">Customer accounts</p>
            <h1>Customers</h1>
            <p>Recently registered customers and their active plans.</p>
          </div>
          <span className="admin-count-badge">{customerCount.toLocaleString("en-NG")} customers</span>
        </header>

        {customers.length === 0 ? (
          <section className="admin-panel admin-empty">
            <p>No customer accounts yet.</p>
          </section>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Customer</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Institution</th>
                  <th scope="col">Active plans</th>
                  <th scope="col">Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <strong>{customer.name}</strong>
                      <span>{customer.email}</span>
                    </td>
                    <td>{customer.phone}</td>
                    <td>{customer.institution || "—"}</td>
                    <td>{customer.subscriptions.length}</td>
                    <td>{formatDate(customer.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {customerCount > customers.length && (
              <p className="admin-table__note">Showing the 50 most recently registered customers.</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
