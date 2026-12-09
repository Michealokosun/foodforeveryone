import type { Metadata } from "next";
import { requireRoles } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Administrator area",
  description: "Authorized administrator access.",
};

export const instant = false;

export default async function AdminPage() {
  await requireRoles(["admin"]);

  return (
    <main className="account-page" id="main-content">
      <section className="account-card">
        <p className="eyebrow">Administrator access</p>
        <h1>Admin area</h1>
        <p>
          You are signed in with administrator access. Management tools will be
          added in their relevant milestones.
        </p>
      </section>
    </main>
  );
}
