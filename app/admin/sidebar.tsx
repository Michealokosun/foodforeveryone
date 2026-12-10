"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { href: "/admin", label: "Overview", icon: "⌂" },
  { href: "/admin/users", label: "Customers", icon: "♙" },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: "▣" },
  { href: "/admin/deliveries", label: "Deliveries", icon: "↗" },
  { href: "/admin/payments", label: "Payment reviews", icon: "₦" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <span className="eyebrow">Food For Everyone</span>
        <strong>Admin workspace</strong>
      </div>
      <nav aria-label="Admin navigation" className="admin-sidebar__nav">
        {sections.map(({ href, label, icon }) => {
          const current = href === "/admin"
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              aria-current={current ? "page" : undefined}
              className={`admin-sidebar__link${current ? " is-active" : ""}`}
              href={href}
              key={href}
            >
              <span aria-hidden="true" className="admin-sidebar__icon">{icon}</span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <Link className="admin-sidebar__back" href="/account">
        ← Back to my account
      </Link>
    </aside>
  );
}
