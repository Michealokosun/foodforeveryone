import type { Metadata } from "next";
import { requireRoles } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Staff area",
  description: "Authorized Food For Everyone staff access.",
};

export const instant = false;

export default async function StaffPage() {
  await requireRoles(["staff", "admin"]);

  return (
    <main className="account-page" id="main-content">
      <section className="account-card">
        <p className="eyebrow">Staff access</p>
        <h1>Staff area</h1>
        <p>
          You are signed in with staff access. Staff tools will be added in
          their relevant milestones.
        </p>
      </section>
    </main>
  );
}
